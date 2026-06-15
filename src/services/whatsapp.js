import makeWASocket, { useMultiFileAuthState } from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import { checkMessageLimit } from '../middlewares/subscription.js';

export async function connectToWhatsApp() {
    // Configura o salvamento da sessão
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    // Inicializa o socket do Baileys
    const sock = makeWASocket.default ? makeWASocket.default({
        auth: state,
        printQRInTerminal: false
    }) : makeWASocket({
        auth: state,
        printQRInTerminal: false
    });

    // Salva as credenciais sempre que atualizadas
    sock.ev.on('creds.update', saveCreds);

    // Gerencia o status da conexão e QR Code
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log('Escaneie o QR Code abaixo para conectar:');
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== 401; // 401 = Desconectado
            console.log('Conexão fechada. Reconectando...', shouldReconnect);
            if (shouldReconnect) {
                connectToWhatsApp();
            }
        } else if (connection === 'open') {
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

        // Extrai o número limpo do remetente
        const sender = msg.key.remoteJid;
        const whatsappNumber = sender.split('@')[0];

        // Passa o número pela guilhotina (middleware de assinatura)
        const check = await checkMessageLimit(whatsappNumber);

        if (!check.allowed) {
            // Bloqueado: responde com o texto vendedor
            await sock.sendMessage(sender, { text: check.reply }, { quoted: msg });
        } else {
            // Permitido: loga a mensagem para enviar à IA posteriormente
            let msgType = Object.keys(msg.message)[0];
            let textContext = '';
            
            if (msgType === 'conversation') {
                textContext = msg.message.conversation;
            } else if (msgType === 'extendedTextMessage') {
                textContext = msg.message.extendedTextMessage.text;
            } else {
                textContext = `[Mensagem tipo: ${msgType}]`;
            }

            console.log(`✅ Mensagem liberada para a IA: ${textContext}`);
        }
    });
}
