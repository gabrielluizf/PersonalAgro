import cron from 'node-cron';
import { listarUsuariosProativos } from './database.js';
import { lembretesParaDigest, aplicarDigestLembretes } from './reminders.js';
import { contasParaDigest, fmtBRL } from './finance.js';
import { getWeatherAndRainRisk } from './weather.js';
import { getMoonPhase } from './moon.js';
import { getActiveSock } from './whatsapp.js';

// Dicas rotativas por dia do mês (zero custo de IA — template puro)
const DICAS = [
    "Aproveita a manhã fresca pro trabalho pesado e guarda o resto pra quando o sol amainar.",
    "Dá uma olhada nas folhas baixeiras hoje — doença começa embaixo e vai subindo.",
    "Praga de manhã tá parada e fácil de ver: 15 minutos de caminhada na lavoura valem ouro.",
    "Se o veranico apertar, irriga de madrugada ou bem cedinho pra perder menos água.",
    "Confere o estoque de semente e insumo da próxima semana antes que falte na hora do aperto.",
    "Mato alto perto do barracão e das cercas é hotel de praga — vale uma roçada.",
    "Vento forte seco resseca folha nova: se for o caso, molha a área cedo pra segurar a umidade."
];

// Dicas pra quem cria gado
const DICAS_GADO = [
    "Confere o cocho de sal mineral hoje — vazio ou molhado é boi ficando fraco sem você ver.",
    "Olha o carrapato entre as pernas e dentro da orelha do bicho — se tá pipocando, hora do banho.",
    "Água limpa e cheia é meio boi: vaca leiteira bebe até 100 litros por dia no calor.",
    "Capim passando do ponto vira palha — roça antes de florar pra manter o valor do pasto.",
    "Vaca parida e bezerra de lado: separa o lote pra não ter perda na confusão do trato.",
    "Confere o peso antes de vender: boi vendido no olho é dinheiro deixado no curral.",
    "Domingo também é dia de caminhar no pasto — 15 minutos observando o rebanho valem ouro."
];

function escolherDica(selectedCrop) {
    const dia = new Date().getDate();
    const criaGado = selectedCrop && /gad|boi|vac|leit|pecu/i.test(selectedCrop);
    const lista = criaGado ? DICAS_GADO : DICAS;
    return lista[dia % lista.length];
}

export function startBroadcast() {
    cron.schedule('0 6 * * *', async () => {
        const sock = getActiveSock();
        if (!sock) {
            console.log('📣 Broadcast: WhatsApp ainda não conectado, pulando.');
            return;
        }

        try {
            const users = await listarUsuariosProativos();
            if (users.length === 0) {
                console.log('📣 Broadcast matinal: nenhum usuário com opt-in hoje.');
                return;
            }

            console.log(`📣 Broadcast matinal para ${users.length} usuário(s)...`);
            const lua = getMoonPhase();

            for (const user of users) {
                try {
                    const weather = await getWeatherAndRainRisk(user.city);
                    const dica = escolherDica(user.selected_crop);
                    const cultura = user.selected_crop && user.selected_crop !== 'indefinido'
                        ? `Dica pra tua ${user.selected_crop}: ${dica} `
                        : `${dica} `;

                    // Alerta de chuva de amanhã (decisão clássica: pulverizar hoje ou amanhã?)
                    const dias = weather.previsaoDias || [];
                    const amanha = dias[1];
                    let alertaAmanha = '';
                    if (amanha) {
                        const chance = parseInt(amanha.chanceDeChuvaMaxima, 10) || 0;
                        if (chance >= 60) {
                            alertaAmanha = `⚠️ Amanhã aperta: ${amanha.chanceDeChuvaMaxima} de chuva (${amanha.condicao}). Se for pulverizar, corre hoje! `;
                        } else if (chance >= 30) {
                            alertaAmanha = `Amanhã tem ${amanha.chanceDeChuvaMaxima} de chance de chuva. `;
                        } else {
                            alertaAmanha = `Amanhã segue seco (${amanha.chanceDeChuvaMaxima} de chuva). `;
                        }
                    }

                    // Alerta de GEADA (mínima ≤5°C nos próximos 2 dias)
                    let alertaGeada = '';
                    for (const d of dias.slice(0, 2)) {
                        const min = parseInt((d.minima || '').replace('°C', ''), 10);
                        if (!isNaN(min) && min <= 5) {
                            alertaGeada = `🥶 ALERTA DE FRIO: mínima de ${d.minima} ${d.dia} — protege mudas e hortaliças, molha o solo no fim da tarde e cobre o que der! `;
                            break;
                        }
                    }

                    // Alerta de VERANICO (3 dias seguidos com <30% de chuva)
                    let alertaVeranico = '';
                    if (dias.length >= 3) {
                        const chances = dias.slice(0, 3).map(d => parseInt((d.chanceDeChuvaMaxima || '').replace('%', ''), 10) || 0);
                        if (chances.every(c => c < 30)) {
                            alertaVeranico = `🏜️ Seca vindo: 3 dias seguidos sem chuva boa — se tiver irrigação, programa; se não, rega as mudas de manhãzinha. `;
                        }
                    }

                    const texto = `☀️ Bom dia! Toque do Zé Agro pra ${user.city}: ${weather.temperaturaAtual} e ${weather.chanceDeChuva} de chance de chuva. ${alertaAmanha}${alertaGeada}${alertaVeranico}${lua.emoji} Lua ${lua.nome} — ${lua.orientacao}. ${cultura}`;

                    // Digest operacional opt-in: lembretes do dia + contas próximas (sem spam)
                    const hojeDigest = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
                    let lembretes = [];
                    let opsTexto = '';
                    try {
                        lembretes = lembretesParaDigest(undefined, user.whatsapp_number, hojeDigest);
                        if (lembretes.length > 0) {
                            const top = lembretes.slice(0, 2).map((l) => l.texto).join(' • ');
                            opsTexto += `⏰ Lembretes: ${top}${lembretes.length > 2 ? ` (+${lembretes.length - 2})` : ''} `;
                        }
                    } catch (e) {
                        console.error(`Digest de lembretes falhou para ${user.whatsapp_number}:`, e.message);
                    }
                    try {
                        const contas = contasParaDigest(undefined, user.whatsapp_number, hojeDigest, 7);
                        if (contas.length > 0) {
                            const top = contas.slice(0, 2).map((c) => `${c.descricao} ${fmtBRL(c.valor)}`).join(' • ');
                            opsTexto += `💵 Contas: ${top}${contas.length > 2 ? ` (+${contas.length - 2})` : ''} `;
                        }
                    } catch (e) {
                        console.error(`Digest de contas falhou para ${user.whatsapp_number}:`, e.message);
                    }

                    const textoFinal = `${texto}${opsTexto}Pra parar os avisos, manda PARAR AVISO.`;

                    const jid = `${user.whatsapp_number}@s.whatsapp.net`;
                    await sock.sendMessage(jid, { text: textoFinal });
                    if (lembretes.length > 0) {
                        aplicarDigestLembretes(undefined, lembretes, hojeDigest);
                    }
                    console.log(`✅ Aviso enviado para ${user.whatsapp_number} (${user.city})`);
                } catch (e) {
                    console.error(`Falha ao enviar aviso para ${user.whatsapp_number}:`, e.message);
                }

                // Espaça os envios para não parecer spam pro WhatsApp
                await new Promise(r => setTimeout(r, 8000));
            }
        } catch (e) {
            console.error('Erro no broadcast matinal:', e);
        }
    }, { timezone: 'America/Sao_Paulo' });

    console.log('⏰ Aviso matinal do Zé Agro agendado para 06:00 (America/Sao_Paulo)');
}
