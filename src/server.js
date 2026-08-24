import express from 'express';
import QRCode from 'qrcode';
import { getCurrentQR } from './services/whatsapp.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/ping', (req, res) => {
    res.status(200).send('pong');
});

// Página com o QR Code do WhatsApp em imagem real (auto-atualiza a cada 40s).
// PROTEGIDA POR TOKEN: quem escanear o QR vincula o número do bot a outro
// celular (sequestro de sessão). Só o dono, com o QR_TOKEN do .env, pode ver.
app.get('/qr', async (req, res) => {
    const token = req.query.token;
    const esperado = process.env.QR_TOKEN;

    if (!esperado || token !== esperado) {
        res.status(404).send('Nada por aqui.');
        return;
    }

    const qr = getCurrentQR();

    if (!qr) {
        res.send(`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Personal Agro</title>
<meta http-equiv="refresh" content="10">
<style>body{background:#111;color:#eee;font-family:Segoe UI,sans-serif;text-align:center;padding-top:60px}</style></head>
<body><h1>🌾 Personal Agro</h1>
<p>✅ WhatsApp conectado — ou aguardando um novo QR Code...</p>
<p style="color:#888">Esta página atualiza automaticamente.</p></body></html>`);
        return;
    }

    const dataUrl = await QRCode.toDataURL(qr, { width: 480, margin: 2 });
    res.send(`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Personal Agro - Conectar WhatsApp</title>
<meta http-equiv="refresh" content="40">
<style>body{background:#111;color:#eee;font-family:Segoe UI,sans-serif;text-align:center;padding-top:30px}
img{background:#fff;padding:12px;border-radius:12px}</style></head>
<body><h1>🌾 Personal Agro</h1>
<p>No celular do <b>número do bot</b>: WhatsApp → Dispositivos conectados → Conectar dispositivo</p>
<img src="${dataUrl}" alt="QR Code do WhatsApp">
<p style="color:#888">O código expira rápido — esta página atualiza sozinha a cada 40s.</p></body></html>`);
});

export function startServer() {
    app.listen(PORT, () => {
        console.log(`🌐 Servidor Web Express rodando na porta ${PORT} (Health Check: /ping)`);
        if (process.env.QR_TOKEN) {
            console.log(`🔐 QR protegido: /qr?token=${process.env.QR_TOKEN}`);
        } else {
            console.log('⚠️ QR_TOKEN não definido no .env — a rota /qr está BLOQUEADA. Defina QR_TOKEN para usar.');
        }
    });
}
