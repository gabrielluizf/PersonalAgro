import fs from 'fs';
import path from 'path';
import makeWASocket, { useMultiFileAuthState, downloadMediaMessage } from '@whiskeysockets/baileys';
import { parseBuffer } from 'music-metadata';
import QRCode from 'qrcode';
import qrcode from 'qrcode-terminal';
import { checkMessageLimit } from '../middlewares/subscription.js';
import { setProactiveOptin, salvarNota, salvarCidade, salvarCulturaEVariedade, apagarPerfil } from './database.js';
import { apagarDadosLocais } from './opsStore.js';
import { listarRegistros, registrosParaCSV } from './field.js';
import { verificarAbuso } from './abuso.js';
import { obterLinkPagamento } from './pagamentos.js';
import { gerarOuReusarPix, intencaoAtiva } from './cobranca.js';
import { extrairEmail, validarCpf } from './pagamentos.js';
import { registrarUsoRecurso, resumoUso, deveNudge, marcarNudge, deveTransicao, marcarTransicao, contarDegradado, textoNudge, textoTransicao, textoPitch, marcarQueroVip, temQueroVip, limparQueroVip, parecePagamento } from './persuasao.js';
import { handleAdminCommand } from './admin.js';
import { generateAgroResponse, transcribeAudio, generateAudioResponse, analyzeCropImage, interpretarMensagemRotacao, detectarIntencaoNatural } from './ai.js';
import { avaliarRotacaoNasa, formatarRotacaoWhatsApp, formatarDetalheRotacaoWhatsApp, SEPARADOR_MENSAGEM_AGREGADA } from './rotation.js';
import { criarLembrete } from './reminders.js';
import { addDaysStr, hojeStr } from './datas.js';
import { registrarSinalAnonimo } from './communitySignals.js';

const userSessions = new Map();
const processingUsers = new Set();
const MAX_SESSIONS = 1000;
let reconnectAttempts = 0;
let currentQR = null;
let activeSock = null;

export function getCurrentQR() {
    return currentQR;
}

export function getActiveSock() {
    return activeSock;
}

// O WhatsApp passou a entregar conversas com o JID interno (@lid) em vez do
// número real. O número verdadeiro vem no remoteJidAlt; usamos ele para o
// banco de dados e sessões, mas SEMPRE respondemos no endereço original.
function resolveSenderNumber(msg) {
    const candidates = [msg.key.remoteJidAlt, msg.key.remoteJid].filter(Boolean);
    const real = candidates.find(j => j.endsWith('@s.whatsapp.net'));
    return (real || candidates[0]).split('@')[0];
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

// Divide textos longos respeitando separador de balão agregado, parágrafos, linhas ou espaços; nunca quebra menus/planos no meio
export function splitMessage(text, maxLen = 900) {
    if (text && text.includes(SEPARADOR_MENSAGEM_AGREGADA)) {
        return text
            .split(SEPARADOR_MENSAGEM_AGREGADA)
            .map((p) => p.trim())
            .filter(Boolean)
            .flatMap((p) => splitMessage(p, maxLen));
    }
    if (!text || text.length <= maxLen || text.includes('\n• ') || /z[ée]\s+agro/i.test(text) || text.includes('*PLANO DE ROTAÇÃO')) {
        return [text];
    }
    const para = text.lastIndexOf('\n\n', maxLen);
    const line = text.lastIndexOf('\n', maxLen);
    const dot = text.lastIndexOf('. ', maxLen);
    const space = text.lastIndexOf(' ', maxLen);
    const idx = para > 150
        ? para
        : line > 150
            ? line
            : dot > 150
                ? dot + 1
                : space > 150
                    ? space
                    : maxLen;
    return [text.slice(0, idx).trim(), text.slice(idx).trim()].filter(Boolean);
}

// Mostra "digitando..." proporcional ao tamanho da resposta antes de enviar
async function sendHumanLike(sock, sender, text, quotedMsg) {
    try {
        const parts = splitMessage(text);
        for (let i = 0; i < parts.length; i++) {
            try {
                await sock.sendPresenceUpdate('composing', sender);
            } catch {}
            await sleep(Math.min(3000, 700 + parts[i].length * 10));
            await sock.sendMessage(sender, { text: parts[i] }, (i === 0 && quotedMsg) ? { quoted: quotedMsg } : undefined);
            if (i < parts.length - 1) await sleep(600);
        }
    } catch (e) {
        console.error('Erro no envio humanizado, fallback direto:', e.message);
        const limpo = String(text || '').replaceAll(SEPARADOR_MENSAGEM_AGREGADA, '\n\n');
        await sock.sendMessage(sender, { text: limpo }, quotedMsg ? { quoted: quotedMsg } : undefined);
    }
}

function safeUnlink(filePath) {
    try {
        fs.unlinkSync(filePath);
    } catch {}
}

function gerarWaveformVoz(buffer, samples = 64) {
    const wave = new Uint8Array(samples);
    const len = buffer?.length || 0;
    for (let i = 0; i < samples; i++) {
        if (len === 0) {
            wave[i] = 45;
            continue;
        }
        const pos = Math.floor((i / samples) * len);
        const byte = buffer[Math.min(len - 1, pos)];
        const envelope = Math.sin(((i + 0.5) / samples) * Math.PI);
        const val = Math.round(18 + ((byte / 255) * 0.65 + envelope * 0.35) * 77);
        wave[i] = Math.max(18, Math.min(95, val));
    }
    return wave;
}

async function sendAudioWithFollowup(sock, sender, fullText, quotedMsg) {
    const textoBruto = String(fullText || '');
    const partes = textoBruto
        .split(SEPARADOR_MENSAGEM_AGREGADA)
        .map((p) => p.trim())
        .filter(Boolean);

    const audioFilePath = await generateAudioResponse(partes[0] || textoBruto);
    if (!audioFilePath || !fs.existsSync(audioFilePath)) return false;

    let audioBuffer;
    try {
        audioBuffer = fs.readFileSync(audioFilePath);
    } finally {
        safeUnlink(audioFilePath);
    }
    if (!audioBuffer || audioBuffer.length === 0) return false;

    let seconds = 10;
    try {
        const meta = await parseBuffer(audioBuffer);
        if (meta?.format?.duration) {
            seconds = Math.max(1, Math.round(meta.format.duration));
        }
    } catch {}

    const isOgg = audioFilePath.toLowerCase().endsWith('.ogg');
    const payload = isOgg
        ? {
            audio: audioBuffer,
            mimetype: 'audio/ogg; codecs=opus',
            ptt: true,
            seconds,
            waveform: gerarWaveformVoz(audioBuffer)
        }
        : {
            audio: audioBuffer,
            mimetype: 'audio/mpeg',
            ptt: false
        };

    try {
        await sock.sendMessage(sender, payload, quotedMsg ? { quoted: quotedMsg } : undefined);
        if (partes.length > 1) {
            await sleep(600);
            await sendHumanLike(sock, sender, partes.slice(1).join('\n\n'), null);
        }
        return true;
    } catch (err) {
        console.error('⚠️ Falha ao enviar áudio no WhatsApp, usando fallback em texto:', err?.message || err);
        return false;
    }
}

// Envia o Pix VIP: QR como imagem + copia-e-cola em mensagem ÚNICA e direta
// (NUNCA pelo sendHumanLike: fatiar o código no meio quebra o copia-e-cola).
async function enviarPixVip(sock, sender, msg, r) {
    const valeAte = r.expiraEm
        ? new Date(r.expiraEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
        : '';
    if (r.qr_code_base64) {
        try {
            await sock.sendMessage(sender, {
                image: Buffer.from(r.qr_code_base64, 'base64'),
                caption: `📸 Escaneia pra pagar R$ 84,99${valeAte ? ` (vale até ${valeAte})` : ''}`
            }, { quoted: msg });
        } catch (e) {
            console.log('Falha ao enviar QR do Pix:', e.message);
        }
    }
    await sock.sendMessage(sender, { text: `📋 Pix copia e cola:\n${r.qr_code}` }, { quoted: msg });
    let fim = 'Cola no app do banco e paga. Assim que cair, eu libero teu VIP sozinho aqui. 🤝';
    if (r.ticket_url) fim += `\n\nPrefere ver numa página? ${r.ticket_url}`;
    if (r.reusado) fim += `\n\n(Aproveitei teu código ainda válido — nada cobrado a mais.)`;
    await sendHumanLike(sock, sender, fim, msg);
}

// Resumo técnico curto para levar ao agrônomo/veterinário/Emater
function resumoParaTecnico(history) {
    const falas = (history || []).slice(-8).map((m) => {
        const quem = m.role === 'user' ? 'Produtor' : 'Zé Agro';
        const texto = String(m.content || '').replace(/\s+/g, ' ').trim().slice(0, 180);
        return texto ? `${quem}: ${texto}` : null;
    }).filter(Boolean);
    if (falas.length === 0) return null;
    return `*🧑‍🌾 Resumo para levar ao técnico*\n${falas.join('\n')}\n\nLeva esse resumo + fotos para agrônomo, veterinário ou Emater. Se for suspeita grave, não espera.`;
}

function caminhoCsvCaderno(numero) {
    const tmpDir = path.resolve('.tmp');
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir);
    // Higieniza: nome do arquivo só com dígitos (JID nunca deve virar path).
    const seguro = String(numero || 'usuario').replace(/\D/g, '') || 'usuario';
    return path.join(tmpDir, `caderno_${seguro}.csv`);
}

async function atenderIntencaoNatural(intencao, { sock, sender, msg, whatsappNumber }) {
    if (!intencao || !intencao.tipo) return false;
    const { tipo } = intencao;

    if (tipo === 'ajuda') {
        console.log(`Ajuda natural solicitada por ${whatsappNumber}`);
        const menu = `🌾 *ZÉ AGRO — COMO CONVERSAR COMIGO*

Fica tranquilo: aqui *você não precisa decorar nenhum comando nem palavra difícil*. É só conversar comigo normal, do jeito que você fala na roça — pode mandar *ÁUDIO* 🎙️ ou *TEXTO* 💬!

Olha exemplos do que você pode me falar ou perguntar:

📸 *Planta ou criação doente:* só mandar uma *FOTO* da folha, do pasto ou do animal que eu olho na hora.
🌱 *O que plantar agora e terra cansada:* _"Tirei a soja, o que eu planto agora?"_ ou _"Minha terra tá seca e fraca, o que aguenta?"_
🚚 *Onde vender a produção:* _"Pra quem eu vendo mandioca aqui perto?"_ ou _"Quem compra milho na minha região?"_
🌦️ *Chuva e lua boa pra plantar:* _"Vai chover essa semana em Itaguaru?"_
💰 *Preço do dia (CEASA) e insumos:* _"Quanto tá a caixa do tomate?"_ ou _"Quanto tá o óleo de neem?"_
📓 *Anotar gastos e lembretes:* _"Anota que gastei 300 reais de diesel"_ ou _"Me lembra amanhã cedo de vacinar os bezerros"_
🌅 *Receber o tempo todo dia cedo:* só falar _"Me manda o tempo todo dia de manhã"_ (ou _"Para de mandar aviso"_ quando não quiser mais).
🧑‍🌾 *Levar no agrônomo/Emater:* só pedir _"Monta um resumo pra eu levar no técnico"_.
📊 *Baixar tuas anotações:* só pedir _"Me manda a planilha do caderno"_.

Você tem *20 conversas grátis todo mês* com tudo liberado. Agora me diz aí: *o que tá precisando olhar na tua terra hoje?* 🤝`;
        await sendHumanLike(sock, sender, menu, msg);
        return true;
    }

    if (tipo === 'apagar_dados') {
        console.log(`🗑️ Autoatendimento LGPD: apagando dados de ${whatsappNumber}`);
        try {
            await apagarPerfil(whatsappNumber);
        } catch (e) {
            console.error('Falha ao apagar perfil:', e.message);
        }
        try {
            apagarDadosLocais(whatsappNumber);
        } catch (e) {
            console.error('Falha ao apagar dados locais:', e.message);
        }
        userSessions.delete(whatsappNumber);
        await sendHumanLike(sock, sender, 'Pronto, apaguei teu perfil, caderno, lembretes e contas por aqui. 🤝 Se mandar mensagem de novo, a gente começa do zero.', msg);
        return true;
    }

    if (tipo === 'falar_com_tecnico') {
        const resumo = resumoParaTecnico(userSessions.get(whatsappNumber));
        try {
            await salvarNota(whatsappNumber, 'Pediu resumo técnico para levar a agrônomo/veterinário/Emater.');
        } catch {}
        if (!resumo) {
            await sendHumanLike(sock, sender, 'Fechado. Me conta rapidinho o que tá acontecendo (cultura ou criação, sintoma e quando começou) que eu monto um resumo certinho pra você levar ao agrônomo, veterinário ou Emater.', msg);
            return true;
        }
        await sendHumanLike(sock, sender, resumo, msg);
        return true;
    }

    if (tipo === 'quero_vip') {
        marcarQueroVip(undefined, whatsappNumber);
        const temPixAuto = !!process.env.MP_ACCESS_TOKEN;
        let respostaVip = `💎 *VIP Zé Agro — R$ 84,99/mês*\nTudo ilimitado: foto, áudio, clima, CEASA, caderno, lembretes.\n`;
        let temOpcao = false;
        if (temPixAuto) {
            respostaVip += `\n📧 Me manda teu *e-mail* que eu gero teu *Pix copia e cola* na hora. Pagou, liberou sozinho. 🤝`;
            temOpcao = true;
        }
        try {
            const mp = await obterLinkPagamento(whatsappNumber);
            if (mp?.link) {
                respostaVip += `\n\n💳 Prefere cartão? Paga aqui:\n${mp.link}`;
                temOpcao = true;
            }
        } catch {}
        const pix = process.env.PIX_CHAVE;
        if (pix && !temPixAuto) {
            respostaVip += `\n\n🔑 Ou Pix direto: ${pix}\n\nPagou? Manda "paguei" ou o comprovante que eu libero. 🤝`;
            temOpcao = true;
        }
        if (!temOpcao) {
            respostaVip += `\nMe confirma aqui que eu te mando a chave de pagamento. 🤝`;
        }
        await sendHumanLike(sock, sender, respostaVip, msg);
        return true;
    }

    if (tipo === 'quero_aviso' || tipo === 'parar_aviso') {
        const ativando = tipo === 'quero_aviso';
        await setProactiveOptin(whatsappNumber, ativando);
        console.log(`Opt-in de avisos (${ativando}) para ${whatsappNumber}`);
        const resposta = ativando
            ? "Fechou! 🌅 Vou te mandar o resumo do tempo toda manhã às 6h, com dica pra tua lavoura. Se eu ainda não souber tua cidade, me fala de onde você tá que eu guardo! (Se um dia quiser parar, é só falar 'para de mandar o aviso de manhã'.)"
            : "Tranquilo, parei os avisos! 👍 Se mudar de ideia é só me pedir 'me manda o tempo todo dia de manhã' que eu volto a enviar.";
        await sendHumanLike(sock, sender, resposta, msg);
        return true;
    }

    if (tipo === 'exportar_csv') {
        const dias = Math.max(1, Math.min(90, Number(intencao.dias) || 30));
        const registros = listarRegistros(undefined, whatsappNumber, dias);
        if (registros.length === 0) {
            await sendHumanLike(sock, sender, '📓 Teu caderno tá vazio nesse período. Pode mandar um áudio ou texto falando _"anota aí que abasteci 40 litros de diesel no trator"_ que eu já guardo pra você.', msg);
            return true;
        }
        const csvPath = caminhoCsvCaderno(whatsappNumber);
        fs.writeFileSync(csvPath, registrosParaCSV(registros), 'utf-8');
        try {
            await sock.sendMessage(sender, {
                document: fs.readFileSync(csvPath),
                mimetype: 'text/csv',
                fileName: `caderno_ze_agro_${dias}d.csv`,
                caption: `📓 Teu caderno dos últimos ${dias} dias (${registros.length} registros).`
            }, { quoted: msg });
        } finally {
            safeUnlink(csvPath);
        }
        return true;
    }

    return false;
}

function arquivarSessaoExpirada() {
    const authDir = path.resolve('auth_info_baileys');
    if (!fs.existsSync(authDir)) return;
    const backupDir = path.resolve('backups');
    fs.mkdirSync(backupDir, { recursive: true });
    const destino = path.join(backupDir, `auth_expired_${Date.now()}`);
    try {
        fs.renameSync(authDir, destino);
    } catch {
        try {
            fs.cpSync(authDir, destino, { recursive: true });
            fs.rmSync(authDir, { recursive: true, force: true });
        } catch (err) {
            console.error('⚠️ Falha ao arquivar sessão expirada:', err.message);
            return;
        }
    }
    console.log(`⚠️ Sessão WhatsApp expirada (401). Backup movido para ${destino}; gerando novo QR Code...`);
}

export async function connectToWhatsApp() {
    // Configura o salvamento da sessão
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const socketConfig = {
        auth: state,
        printQRInTerminal: false,
        syncFullHistory: false,
        generateHighQualityLinkPreviews: false,
        markOnlineOnConnect: false
    };

    // Inicializa o socket do Baileys
    const sock = makeWASocket.default ? makeWASocket.default(socketConfig) : makeWASocket(socketConfig);
    activeSock = sock;

    // Salva as credenciais sempre que atualizadas
    sock.ev.on('creds.update', saveCreds);

    // Gerencia o status da conexão e QR Code
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            currentQR = qr;
            console.log('Escaneie o QR Code abaixo para conectar:');
            qrcode.generate(qr, { small: true });
            QRCode.toFile(path.resolve('qrcode.png'), qr, { width: 480, margin: 2 }).catch(() => {});
        }

        if (connection === 'close') {
            currentQR = null;
            const statusCode = (lastDisconnect?.error)?.output?.statusCode;
            if (statusCode === 401) {
                arquivarSessaoExpirada();
                reconnectAttempts = 0;
                setTimeout(connectToWhatsApp, 2000);
                return;
            }
            console.log('Conexão fechada. Reconectando...', true);
            // Backoff progressivo para não martelar o servidor em caso de instabilidade
            const delay = Math.min(30000, 3000 * Math.pow(2, reconnectAttempts));
            reconnectAttempts++;
            setTimeout(connectToWhatsApp, delay);
        } else if (connection === 'open') {
            reconnectAttempts = 0;
            currentQR = null;
            safeUnlink(path.resolve('qrcode.png'));
            console.log('✅ WhatsApp conectado com sucesso!');
        }
    });

    // Escuta novas mensagens
    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        
        // Ignora mensagens enviadas pelo próprio bot, mensagens sem conteúdo, ou status/stories
        if (!msg.message || msg.key.fromMe || msg.key.remoteJid === 'status@broadcast') {
            return;
        }

        // Extrai o número limpo do remetente (número real, não LID interno)
        const sender = msg.key.remoteJid;
        const whatsappNumber = resolveSenderNumber(msg);

        // Grupos: ignorados (responder grupo = custo infinito de IA + spam)
        if (sender.endsWith('@g.us')) {
            return;
        }

        // Anti-spam: ignora se já estiver processando
        if (processingUsers.has(whatsappNumber)) {
            await sock.sendMessage(sender, { text: "Guenta a mão sô, tô processando sua última mensagem!" }, { quoted: msg });
            return;
        }
        processingUsers.add(whatsappNumber);

        try {
            // Extrai a mensagem real (lidando com ephemeral, viewOnce e contextInfo)
            let messageContent = msg.message;
            if (messageContent?.ephemeralMessage) {
                messageContent = messageContent.ephemeralMessage.message;
            }
            if (messageContent?.viewOnceMessage) {
                messageContent = messageContent.viewOnceMessage.message;
            }
            if (messageContent?.viewOnceMessageV2) {
                messageContent = messageContent.viewOnceMessageV2.message;
            }
            if (messageContent?.documentWithCaptionMessage) {
                messageContent = messageContent.documentWithCaptionMessage.message;
            }

            let msgType = Object.keys(messageContent)[0];
            if (msgType === 'senderKeyDistributionMessage' || msgType === 'messageContextInfo') {
                msgType = Object.keys(messageContent)[1] || msgType;
            }

            // Comandos administrativos: sempre funcionam, fora da cota mensal
            const rawText = (messageContent.conversation || messageContent.extendedTextMessage?.text || '').trim();

            // Painel do dono: comandos "/" só respondem pro OWNER_NUMBER
            const ownerNumber = process.env.OWNER_NUMBER;
            if (ownerNumber && whatsappNumber === ownerNumber && rawText.startsWith('/')) {
                console.log(`🔧 Comando admin de ${ownerNumber}: ${rawText}`);
                const respostaAdmin = await handleAdminCommand(rawText);
                if (respostaAdmin) {
                    await sendHumanLike(sock, sender, respostaAdmin, msg);
                    return;
                }
            }
            const ehDono = ownerNumber && whatsappNumber === ownerNumber;

            // Blindagem anti-abuso (pré-cota: flood não queima cota nem IA)
            if (!ehDono) {
                const audioSeconds = msgType === 'audioMessage' ? (messageContent.audioMessage?.seconds || 0) : 0;
                const checagem = verificarAbuso(undefined, { numero: whatsappNumber, texto: rawText, msgType, audioSeconds });
                if (checagem.bloqueado) {
                    await sock.sendMessage(sender, { text: checagem.resposta }, { quoted: msg });
                    return;
                }
            }

            // Pagamento VIP: "paguei"/comprovante com flag QUERO VIP → avisa o dono
            if (!ehDono && temQueroVip(undefined, whatsappNumber) && parecePagamento(rawText)) {
                try {
                    if (ownerNumber) {
                        await sock.sendMessage(`${ownerNumber}@s.whatsapp.net`, { text: `💰 Pagamento VIP: ${whatsappNumber} disse que pagou. Confirma com /vip ${whatsappNumber}` });
                    }
                } catch {}
                limparQueroVip(undefined, whatsappNumber);
                await sendHumanLike(sock, sender, 'Recebido! 🫡 Vou conferir aqui e já te libero o VIP. Valeu pela confiança, sô!', msg);
                return;
            }

            // E-mail pro Pix automático (flag QUERO VIP): gera o código sem gastar IA.
            // "Paguei" já foi tratado acima; aqui só entra e-mail/CPF de verdade.
            if (!ehDono && temQueroVip(undefined, whatsappNumber) && !parecePagamento(rawText) && process.env.MP_ACCESS_TOKEN) {
                const emailNovo = extrairEmail(rawText);
                const cpf = validarCpf(rawText);
                if (emailNovo || cpf) {
                    const pend = intencaoAtiva(undefined, whatsappNumber);
                    const email = emailNovo || pend?.email;
                    if (!email) {
                        await sock.sendMessage(sender, { text: 'Me manda teu e-mail primeiro que eu gero o Pix. 📧' }, { quoted: msg });
                        return;
                    }
                    const r = await gerarOuReusarPix(undefined, { numero: whatsappNumber, email, ...(cpf ? { cpf } : {}) });
                    if (r.precisaCpf) {
                        await sock.sendMessage(sender, { text: `Beleza, ${email}! Agora me manda os 11 números do teu CPF (o Mercado Pago exige pra gerar o Pix).` }, { quoted: msg });
                        return;
                    }
                    if (r.erro || !r.qr_code) {
                        await sock.sendMessage(sender, { text: `Eita, ${r.erro || 'não consegui gerar o Pix agora. Tenta de novo em 1 min.'}` }, { quoted: msg });
                        return;
                    }
                    await enviarPixVip(sock, sender, msg, r);
                    return;
                }
            }

            const intencaoTexto = detectarIntencaoNatural(rawText);
            if (intencaoTexto && intencaoTexto.tipo !== 'exportar_csv') {
                await atenderIntencaoNatural(intencaoTexto, { sock, sender, msg, whatsappNumber });
                return;
            }

            // Passa o número pela guilhotina (middleware de assinatura)
            const check = await checkMessageLimit(whatsappNumber);

        if (!check.allowed) {
            // Bloqueado: responde com o texto vendedor + recap real do que ele usou
            let replyBloqueio = check.reply;
            try {
                const resumo = resumoUso(undefined, whatsappNumber);
                if (resumo?.texto) replyBloqueio += `\n\n(esse mês tu usou: ${resumo.texto} — no VIP nada disso acaba)`;
            } catch {}
            await sock.sendMessage(sender, { text: replyBloqueio }, { quoted: msg });
        } else {
            // Exportação do caderno em CSV (conta como mensagem, fora da IA)
            if (intencaoTexto?.tipo === 'exportar_csv') {
                await atenderIntencaoNatural(intencaoTexto, { sock, sender, msg, whatsappNumber });
                return;
            }
            // Lead novo: boas-vindas do Zé Agro antes de responder o que ele pediu
            if (check.isNew) {
                console.log(`🎉 Novo lead: ${whatsappNumber} — enviando boas-vindas`);
                const boasVindas = `Opa, firmeza! 🌾 Eu sou o *Zé Agro*, teu parceiro de lavoura direto aqui no zap!

Comigo *você não precisa decorar nenhum comando nem palavra difícil* — pode mandar *ÁUDIO* 🎙️ falando normal ou escrever do teu jeito que eu te entendo:

📸 *Manda uma FOTO* da planta doente ou animal ferido → eu digo o que é e como resolver
🎙️ *Manda um ÁUDIO* → eu te escuto e respondo em áudio também
🌱 *Não sabe o que plantar depois da colheita?* → fala _"tirei a soja em Rio Verde, o que eu planto agora?"_ ou _"minha terra tá cansada e seca, o que aguenta?"_
🚚 *Quer saber pra quem vender?* → pergunta _"pra quem eu vendo mandioca aqui perto?"_
🌦️ *Previsão de chuva e lua boa* → _"vai chover essa semana em Itaguaru?"_
💰 *Preço da CEASA e insumos* → _"quanto tá o tomate hoje?"_ ou _"onde acho óleo de neem?"_
🐄 *Gado de corte e leite, crédito Pronaf, gastos e lembretes* → só pedir normal, tipo _"anota 300 reais de diesel"_ ou _"me avisa do tempo todo dia cedo"_

Você tem *20 conversas grátis todo mês* com tudo liberado. Se em algum momento bater dúvida de como mexer, é só falar *"como é que funciona isso?"*.
(Seu número fica só pra te identificar aqui; se um dia quiser apagar tudo teu, basta pedir _"apaga meus dados"_.)

Agora sim, me conta: *o que tá pegando aí na tua terra hoje?* 👊`;
                await sendHumanLike(sock, sender, boasVindas, msg);
            }
            // Permitido: repassa para a IA

            let textContext = '';
            
            // Anti-abuso: limita o tamanho do texto (economia de tokens e evita flood de contexto)
            const MAX_INPUT = 1000;
            const cortar = (t) => (t && t.length > MAX_INPUT ? t.slice(0, MAX_INPUT) + '... [texto cortado]' : t);
            
            if (msgType === 'conversation') {
                textContext = cortar(messageContent.conversation);
            } else if (msgType === 'extendedTextMessage') {
                textContext = cortar(messageContent.extendedTextMessage.text);
            } else if (msgType === 'imageMessage') {
                // No modo econômico, análise de foto é exclusividade VIP (pitch direto, sem gastar IA)
                if (check.degraded) {
                    console.log('Modo econômico: foto recebida, respondendo pitch VIP.');
                    await sendHumanLike(sock, sender, "Opa, foto chegou! 📸 Só que a análise de imagem virou recurso VIP, sô — seu mês grátis esgotou. O Premium (R$ 84,99/mês) destrava leitura de foto, resposta em áudio e clima na hora. Enquanto isso, me descreve o que você tá vendo na planta que eu ajudo no que der!", msg);
                    return;
                }
                // Comprovante de Pix (foto) com flag QUERO VIP: sem gastar Gemini
                const captionRecibo = messageContent.imageMessage.caption || '';
                if (!ehDono && temQueroVip(undefined, whatsappNumber) && parecePagamento(captionRecibo)) {
                    try {
                        if (ownerNumber) {
                            await sock.sendMessage(`${ownerNumber}@s.whatsapp.net`, { text: `💰 Pagamento VIP: ${whatsappNumber} mandou comprovante (foto). Confirma com /vip ${whatsappNumber}` });
                        }
                    } catch {}
                    limparQueroVip(undefined, whatsappNumber);
                    await sendHumanLike(sock, sender, 'Comprovante recebido! 🫡 Vou conferir e já te libero o VIP. Valeu, sô!', msg);
                    return;
                }
                console.log('Baixando imagem para análise...');
                try {
                    const buffer = await downloadMediaMessage(msg, 'buffer', { }, { 
                        logger: console, 
                        reuploadRequest: sock.updateMediaMessage 
                    });
                    
                    if (buffer) {
                        console.log('🖼️ Imagem baixada com sucesso. Tamanho:', buffer.length);
                        const mimeType = messageContent.imageMessage.mimetype;
                        const caption = messageContent.imageMessage.caption || '';
                        
                        console.log('Analisando imagem com Gemini Flash...');
                        const diag = await analyzeCropImage(buffer, mimeType, caption);
                        console.log(`Diagnóstico: "${diag}"`);
                        try { registrarUsoRecurso(undefined, whatsappNumber, 'foto'); } catch {}
                        
                        textContext = `[DIAGNÓSTICO TÉCNICO DE IMAGEM: ${diag}]`;
                        if(caption) {
                            textContext += `\nLegenda do usuário: ${caption}`;
                        }
                    } else {
                        console.error('Falha: Buffer da imagem veio vazio.');
                        textContext = `[FALHA NA ANÁLISE VISUAL: Não foi possível carregar a imagem do WhatsApp.]`;
                    }
                } catch (e) {
                    console.error('Erro ao baixar mídia da imagem:', e);
                    textContext = `[FALHA NA ANÁLISE VISUAL: Ocorreu um erro na conexão ao processar a imagem do WhatsApp.]`;
                }
            } else if (msgType === 'audioMessage') {
                console.log('Baixando áudio para transcrição...');
                let audioFilePath = null;
                try {
                    const buffer = await downloadMediaMessage(msg, 'buffer', { }, { 
                        logger: console, 
                        reuploadRequest: sock.updateMediaMessage 
                    });
                    
                    const tmpDir = path.resolve('.tmp');
                    if (!fs.existsSync(tmpDir)) {
                        fs.mkdirSync(tmpDir);
                    }
                    
                    audioFilePath = path.join(tmpDir, `audio_${whatsappNumber}_${Date.now()}.ogg`);
                    fs.writeFileSync(audioFilePath, buffer);
                    
                    console.log('Transcrevendo áudio...');
                    textContext = await transcribeAudio(audioFilePath);
                } catch (e) {
                    console.error('Erro ao processar áudio:', e);
                } finally {
                    if (audioFilePath) safeUnlink(audioFilePath);
                }
                
                if (!textContext) {
                    await sock.sendMessage(sender, { text: "🌾 Desculpe, não consegui entender o áudio. Pode mandar por escrito?" }, { quoted: msg });
                    return;
                }
                console.log(`Áudio transcrito: "${textContext}"`);
                try { registrarUsoRecurso(undefined, whatsappNumber, 'audio'); } catch {}
                const intencaoAudio = detectarIntencaoNatural(textContext);
                if (intencaoAudio) {
                    await atenderIntencaoNatural(intencaoAudio, { sock, sender, msg, whatsappNumber });
                    return;
                }
            } else {
                return; // Ignora outros tipos
            }

            console.log('Gerando resposta com IA...');

            // Gerencia o histórico do usuário na sessão
            if (!userSessions.has(whatsappNumber)) {
                // Teto de memória: descarta a sessão mais antiga se passar do limite
                if (userSessions.size >= MAX_SESSIONS) {
                    const oldest = userSessions.keys().next().value;
                    userSessions.delete(oldest);
                }
                userSessions.set(whatsappNumber, []);
            }
            const history = userSessions.get(whatsappNumber);
            
            // Adiciona a mensagem atual ao histórico
            history.push({ role: 'user', content: textContext });
            
            // Mantém apenas as últimas 10 mensagens para economizar tokens
            if (history.length > 10) {
                history.shift();
            }

            const rotacaoIntent = interpretarMensagemRotacao(textContext, check.city, check.selectedCrop, history);
            if (rotacaoIntent) {
                let respostaRotacao = '';
                if (rotacaoIntent.tipo === 'plano_compartilhado') {
                    try { await salvarCidade(whatsappNumber, rotacaoIntent.cidade); } catch {}
                    if (rotacaoIntent.culturaAnterior) {
                        try { await salvarCulturaEVariedade(whatsappNumber, rotacaoIntent.culturaAnterior); } catch {}
                    }
                    try { await salvarNota(whatsappNumber, `Plano #1 NASA (${rotacaoIntent.cidade}): ${rotacaoIntent.planoTop1}`); } catch {}
                    respostaRotacao = rotacaoIntent.resposta;
                } else if (rotacaoIntent.tipo === 'comando_rotacao') {
                    try { registrarUsoRecurso(undefined, whatsappNumber, 'rotacao'); } catch {}
                    const r = await avaliarRotacaoNasa({
                        cidade: rotacaoIntent.cidade,
                        cultura_anterior: rotacaoIntent.culturaAnterior,
                        prioridade: rotacaoIntent.prioridade
                    });
                    try { await salvarCidade(whatsappNumber, r.contexto?.municipio?.split(' - ')[0] || rotacaoIntent.cidade); } catch {}
                    try {
                        registrarSinalAnonimo({
                            municipioKey: r.contexto?.municipio_key,
                            culturaAnterior: r.contexto?.cultura_anterior,
                            prioridade: r.contexto?.prioridade,
                            planoEscolhido: r.ranking?.[0]?.titulo
                        });
                    } catch {}
                    if (
                        rotacaoIntent.modo === 'custo'
                        || rotacaoIntent.modo === 'manejo'
                        || rotacaoIntent.modo === 'calculo_area'
                        || rotacaoIntent.modo === 'escoamento'
                    ) {
                        respostaRotacao = formatarDetalheRotacaoWhatsApp(r, rotacaoIntent.modo, rotacaoIntent.culturaAlvo, rotacaoIntent.opcoes);
                    } else if (rotacaoIntent.modo === 'janela_contato') {
                        try { await setProactiveOptin(whatsappNumber, true); } catch {}
                        try {
                            const primeiraCultura = r.ranking?.[0]?.etapas_detalhadas?.[0]?.cultura
                                || r.ranking?.[0]?.etapas?.[0]?.nome
                                || r.ranking?.[0]?.titulo?.split('→')?.[0]?.trim()
                                || 'novo plantio';
                            const cidadeLabel = r.contexto?.municipio || rotacaoIntent.cidade;
                            criarLembrete(undefined, {
                                numero: whatsappNumber,
                                texto: `Conferir umidade da terra e janela de entrada para ${primeiraCultura} em ${cidadeLabel}`,
                                quando: addDaysStr(hojeStr(), 5)
                            });
                        } catch {}
                        respostaRotacao = formatarDetalheRotacaoWhatsApp(r, 'janela_contato', rotacaoIntent.culturaAlvo);
                    } else {
                        respostaRotacao = `📋 *Aqui tá no modo profissional (ficha técnica completa):*\n\n${formatarRotacaoWhatsApp(r)}\n\nSe quiser olhar pra outra cidade ou outra lavoura, é só me falar normal: _"colhi milho em Jataí, o que eu planto agora?"_ ou _"pra quem eu vendo?"_`;
                    }
                }

                history.push({ role: 'assistant', content: respostaRotacao.replaceAll(SEPARADOR_MENSAGEM_AGREGADA, '\n\n') });
                if (history.length > 10) history.shift();

                if (msgType === 'audioMessage' && !check.degraded) {
                    console.log('Gerando áudio de resposta...');
                    const enviouAudio = await sendAudioWithFollowup(sock, sender, respostaRotacao, msg);
                    if (enviouAudio) return;
                }
                await sendHumanLike(sock, sender, respostaRotacao, msg);
                return;
            }

            const aiResponse = await generateAgroResponse(history, check.planType || 'low_ticket', check.selectedCrop || 'indefinido', check.userVariety || 'indefinido', whatsappNumber, false, check.degraded === true, { city: check.city, notes: check.notes, isAudio: msgType === 'audioMessage' });
            
            // Extrai imagem de produto (marcador [PRODUCT_IMAGE:url])
            let productImage = null;
            let cleanResponse = aiResponse;
            const imageMatch = aiResponse.match(/\[PRODUCT_IMAGE:(https?:\/\/[^\]]+)\]/);
            if (imageMatch) {
                productImage = imageMatch[1];
                cleanResponse = aiResponse.replace(/\[PRODUCT_IMAGE:[^\]]+\]\n?/g, '').trim();
            }

            // Envia imagem do produto PRIMEIRO (se disponível)
            if (productImage) {
                try {
                    await sock.sendMessage(sender, {
                        image: { url: productImage },
                        caption: '📸 Produto encontrado:'
                    }, { quoted: msg });
                } catch (imgErr) {
                    console.log('⚠️ Erro ao enviar imagem do produto:', imgErr.message);
                }
            }
            
            // Persuasão honesta: só em texto, nunca pra VIP, frequência limitada
            let extras = '';
            const ehVip = check.planType === 'premium';
            const ehTexto = msgType !== 'audioMessage';
            if (!ehVip && ehTexto) {
                if (!check.degraded) {
                    const nudge = deveNudge(undefined, whatsappNumber, check.remaining);
                    if (nudge) {
                        extras += textoNudge(nudge, resumoUso(undefined, whatsappNumber));
                        marcarNudge(undefined, whatsappNumber, nudge);
                    }
                } else {
                    if (deveTransicao(undefined, whatsappNumber)) {
                        await sendHumanLike(sock, sender, textoTransicao(resumoUso(undefined, whatsappNumber)), msg);
                        marcarTransicao(undefined, whatsappNumber);
                    }
                    const degCount = contarDegradado(undefined, whatsappNumber);
                    if (degCount % 3 === 0) {
                        extras += textoPitch(degCount, resumoUso(undefined, whatsappNumber));
                    }
                }
            }

            // Adiciona a resposta do bot ao histórico (sem o marcador de imagem ou separador interno)
            history.push({ role: 'assistant', content: cleanResponse.replaceAll(SEPARADOR_MENSAGEM_AGREGADA, '\n\n') });
            
            if (history.length > 10) {
                history.shift();
            }
            
            if (msgType === 'audioMessage' && !check.degraded) {
                console.log('Gerando áudio de resposta...');
                const enviouAudio = await sendAudioWithFollowup(sock, sender, cleanResponse, msg);
                if (!enviouAudio) {
                    // Fallback para texto se falhar a geração ou envio de áudio
                    await sendHumanLike(sock, sender, cleanResponse + extras, msg);
                }
            } else {
                // Modo econômico ou mensagem de texto: resposta em texto humanizada
                await sendHumanLike(sock, sender, cleanResponse + extras, msg);
            }
        }
        } catch (globalError) {
            console.error('Erro global ao processar mensagem:', globalError);
            await sock.sendMessage(sender, { text: "Eita, minha cabeça deu um nó aqui agora com a internet! Pode repetir, por favor?" }, { quoted: msg });
        } finally {
            processingUsers.delete(whatsappNumber);
        }
    });
}
