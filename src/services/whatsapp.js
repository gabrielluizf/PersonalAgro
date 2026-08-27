import fs from 'fs';
import path from 'path';
import makeWASocket, { useMultiFileAuthState, downloadMediaMessage } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import { checkMessageLimit } from '../middlewares/subscription.js';
import { setProactiveOptin } from './database.js';
import { handleAdminCommand } from './admin.js';
import { generateAgroResponse, transcribeAudio, generateAudioResponse, analyzeCropImage } from './ai.js';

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

// Divide textos longos em até 2 partes num fim de frase, como uma pessoa faria
function splitMessage(text, maxLen = 400) {
    if (!text || text.length <= maxLen) return [text];
    const cut = text.lastIndexOf('. ', maxLen);
    const idx = cut > 150 ? cut + 1 : maxLen;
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
            await sock.sendMessage(sender, { text: parts[i] }, { quoted: quotedMsg });
            if (i < parts.length - 1) await sleep(600);
        }
    } catch (e) {
        console.error('Erro no envio humanizado, fallback direto:', e.message);
        await sock.sendMessage(sender, { text }, { quoted: quotedMsg });
    }
}

function safeUnlink(filePath) {
    try {
        fs.unlinkSync(filePath);
    } catch {}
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
        }

        if (connection === 'close') {
            const statusCode = (lastDisconnect?.error)?.output?.statusCode;
            const shouldReconnect = statusCode !== 401; // 401 = sessão deslogada
            console.log('Conexão fechada. Reconectando...', shouldReconnect);
            if (shouldReconnect) {
                // Backoff progressivo para não martelar o servidor em caso de instabilidade
                const delay = Math.min(30000, 3000 * Math.pow(2, reconnectAttempts));
                reconnectAttempts++;
                setTimeout(connectToWhatsApp, delay);
            }
        } else if (connection === 'open') {
            reconnectAttempts = 0;
            currentQR = null;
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

            const comando = rawText.toUpperCase();
            if (['QUERO AVISO', 'PARAR AVISO', 'MENU', 'AJUDA'].includes(comando)) {
                if (comando === 'MENU' || comando === 'AJUDA') {
                    console.log(`Menu solicitado por ${whatsappNumber}`);
                    const menu = `🌾 ZÉ AGRO — TEU PARCEIRO DO CAMPO
📸 Manda FOTO de planta doente ou animal ferido que eu analiso
🎙️ Manda ÁUDIO falando que eu te entendo e respondo em áudio
🌦️ Clima 7 dias e lua pra plantar: "vai chover amanhã em Itaguaru?"
💰 Cotação CEASA de hoje: "quanto tá o tomate?"
🐄 Gado de corte e leite: carrapato, pastagem, ordenha, raças
💳 Crédito Pronaf: te explico as linhas e o que o banco pede
🛒 Produto com link de compra: "quanto tá o óleo de neem?"
🌅 Aviso do tempo toda manhã às 6h: mande QUERO AVISO
💎 VIP R$ 84,99/mês: tudo isso ILIMITADO

20 consultas grátis por mês, com tudo liberado. Agora me conta: o que tá pegando aí?`;
                    await sendHumanLike(sock, sender, menu, msg);
                    return;
                }
                const ativando = comando === 'QUERO AVISO';
                await setProactiveOptin(whatsappNumber, ativando);
                console.log(`Opt-in de avisos (${ativando}) para ${whatsappNumber}`);
                const resposta = ativando
                    ? "Fechou! 🌅 Vou te mandar o resumo do tempo toda manhã às 6h, com dica pra tua lavoura. Se eu ainda não souber tua cidade, me fala de onde você tá que eu guardo!"
                    : "Tranquilo, parei os avisos! 👍 Se mudar de ideia é só mandar QUERO AVISO de novo.";
                await sendHumanLike(sock, sender, resposta, msg);
                return;
            }

            // Passa o número pela guilhotina (middleware de assinatura)
            const check = await checkMessageLimit(whatsappNumber);

        if (!check.allowed) {
            // Bloqueado: responde com o texto vendedor
            await sock.sendMessage(sender, { text: check.reply }, { quoted: msg });
        } else {
            // Lead novo: boas-vindas do Zé Agro antes de responder o que ele pediu
            if (check.isNew) {
                console.log(`🎉 Novo lead: ${whatsappNumber} — enviando boas-vindas`);
                const boasVindas = `Opa, firmeza! 🌾 Eu sou o *Zé Agro*, teu agrônomo de bolso — e olha o que eu faço por você direto aqui no zap:

📸 *Manda uma FOTO* da planta doente → eu digo o que é e como resolver
🎙️ *Manda um ÁUDIO* → eu te escuto e te respondo falando
🌦️ *Clima com 7 dias de previsão* + a fase da lua certa pra plantar
💰 *Preço da CEASA* na hora: "quanto tá o tomate?"
🐄 *Gado de corte e leite*: carrapato, pastagem, ordenha, raças
💳 *Crédito Pronaf*: te explico as linhas e o que o banco pede
🛒 *Acho o produto* que você precisa com link de compra
🌅 *Aviso matinal* com o tempo do teu lado: mande QUERO AVISO

Tudo isso com *20 consultas grátis por mês*, com tudo liberado. Passou disso eu continuo te ajudando no modo básico — ou vira *VIP* (R$ 84,99/mês) e não passa perrengue.

Manda *MENU* quando quiser rever tudo.
(Seu número fica só pra te identificar aqui — pra apagar seus dados é só pedir.)

Agora sim, me conta: *o que tá pegando aí na tua lavoura?* 👊`;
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

            const aiResponse = await generateAgroResponse(history, check.planType || 'low_ticket', check.selectedCrop || 'indefinido', check.userVariety || 'indefinido', whatsappNumber, false, check.degraded === true, { city: check.city, notes: check.notes });
            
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
            
            // Adiciona a resposta do bot ao histórico (sem o marcador de imagem)
            history.push({ role: 'assistant', content: cleanResponse });
            
            if (history.length > 10) {
                history.shift();
            }
            
            if (msgType === 'audioMessage' && !check.degraded) {
                console.log('Gerando áudio de resposta...');
                const audioFilePath = await generateAudioResponse(aiResponse);
                if (audioFilePath) {
                    await sock.sendMessage(sender, {
                        audio: { url: audioFilePath },
                        mimetype: 'audio/mpeg',
                        ptt: true
                    }, { quoted: msg });

                    // Limpar arquivo temporário de áudio gerado
                    safeUnlink(audioFilePath);
                } else {
                    // Fallback para texto se falhar a geração de áudio
                    await sendHumanLike(sock, sender, cleanResponse, msg);
                }
            } else {
                // Modo econômico ou mensagem de texto: resposta em texto humanizada
                await sendHumanLike(sock, sender, cleanResponse, msg);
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
