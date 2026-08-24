import cron from 'node-cron';
import { listarUsuariosProativos } from './database.js';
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
            const dica = DICAS[new Date().getDate() % DICAS.length];

            for (const user of users) {
                try {
                    const weather = await getWeatherAndRainRisk(user.city);
                    const cultura = user.selected_crop && user.selected_crop !== 'indefinido'
                        ? `Dica pra tua ${user.selected_crop}: ${dica} `
                        : `${dica} `;

                    // Alerta de chuva de amanhã (decisão clássica: pulverizar hoje ou amanhã?)
                    const amanha = weather.previsao3Dias?.[1];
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

                    const texto = `☀️ Bom dia! Toque do Zé Agro pra ${user.city}: ${weather.temperaturaAtual} e ${weather.chanceDeChuva} de chance de chuva. ${alertaAmanha}${lua.emoji} Lua ${lua.nome} — ${lua.orientacao}. ${cultura}Pra parar os avisos, manda PARAR AVISO.`;

                    const jid = `${user.whatsapp_number}@s.whatsapp.net`;
                    await sock.sendMessage(jid, { text: texto });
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
