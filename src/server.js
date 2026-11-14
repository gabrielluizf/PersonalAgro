import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import QRCode from 'qrcode';
import { getCurrentQR } from './services/whatsapp.js';
import { avaliarRotacaoNasa, formatarRotacaoWhatsApp, listarMunicipiosGoias } from './services/rotation.js';
import { registrarSinalAnonimo } from './services/communitySignals.js';

dns.setDefaultResultOrder('ipv4first');

const TILE_CACHE = new Map();
const MAX_TILE_CACHE_ENTRIES = 300;
const EMPTY_TILE_PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIAAAUAAeImBZsAAAAASUVORK5CYII=',
    'base64'
);

/**
 * Monta as URLs candidatas para camadas de mapa base e satélite NASA GIBS.
 */
function buildTileCandidateUrls(layer, z, y, x) {
    if (layer === 'base') {
        return [
            `https://a.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}.png`,
            `https://tile.openstreetmap.org/${z}/${x}/${y}.png`
        ];
    }
    if (layer === 'ndvi') {
        return [
            `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDVI_8Day/default/GoogleMapsCompatible_Level9/${z}/${y}/${x}.png`
        ];
    }
    if (layer === 'smap') {
        return [
            `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/SMAP_L4_Analyzed_Surface_Soil_Moisture/default/GoogleMapsCompatible_Level6/${z}/${y}/${x}.png`
        ];
    }
    return null;
}

/**
 * Registra tile PNG em memória com limite fixo para evitar crescimento ilimitado.
 */
function setCachedTile(key, buffer) {
    if (TILE_CACHE.size >= MAX_TILE_CACHE_ENTRIES) {
        const oldestKey = TILE_CACHE.keys().next().value;
        TILE_CACHE.delete(oldestKey);
    }
    TILE_CACHE.set(key, buffer);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, 'public');

export const app = express();
const PORT = process.env.PORT || 3000;

// Parser de query simples (querystring nativo): remove o `qs` da rota de
// ataque — só precisamos de ?token=xxx, sem parsing de bracket-keys.
app.set('query parser', 'simple');
app.use(express.json({ limit: '64kb' }));
app.use(express.static(PUBLIC_DIR));

// Rate limit em memória só para a rota sensível /qr (anti brute-force no token).
// Sem dependências: janela deslizante de 10 tentativas/min por IP.
const qrHits = new Map();
function qrRateLimit(req, res, next) {
    const agora = Date.now();
    const ip = req.ip || 'desconhecido';
    const lista = (qrHits.get(ip) || []).filter((t) => agora - t < 60000);
    if (lista.length >= 10) {
        res.status(429).send('Calma lá. Tenta de novo em 1 minuto.');
        return;
    }
    lista.push(agora);
    qrHits.set(ip, lista);
    if (qrHits.size > 500) qrHits.clear(); // teto anti-vazamento de memória
    next();
}

app.get('/ping', (req, res) => {
    res.status(200).send('pong');
});

app.get('/rotacao', (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'rotacao.html'));
});

app.get('/api/rotacao/cidades', (req, res) => {
    try {
        res.json({ ok: true, cidades: listarMunicipiosGoias() });
    } catch (err) {
        console.error('Erro ao listar municípios:', err);
        res.status(500).json({ ok: false, erro: 'Erro ao carregar municípios.' });
    }
});

app.get('/api/rotacao/tile/:layer/:z/:y/:x', async (req, res) => {
    const { layer, z, y, x } = req.params;
    const urls = buildTileCandidateUrls(layer, z, y, x);
    if (!urls || !/^\d+$/.test(z) || !/^\d+$/.test(y) || !/^\d+$/.test(x)) {
        return res.status(400).json({ ok: false, erro: 'Parâmetros de tile inválidos.' });
    }

    const zoom = Number(z);
    const tileY = Number(y);
    const tileX = Number(x);
    const maxCoord = 2 ** zoom;
    if (zoom > 19 || tileY >= maxCoord || tileX >= maxCoord) {
        return res.status(400).json({ ok: false, erro: 'Coordenadas de tile fora da faixa válida.' });
    }

    if ((layer === 'smap' && zoom > 6) || (layer === 'ndvi' && zoom > 9)) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return res.status(200).send(EMPTY_TILE_PNG);
    }

    const cacheKey = `${layer}/${z}/${y}/${x}`;
    const cached = TILE_CACHE.get(cacheKey);
    if (cached) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=3600');
        return res.status(200).send(cached);
    }

    for (const url of urls) {
        try {
            const upstream = await fetch(url, {
                signal: AbortSignal.timeout(8000),
                headers: { 'User-Agent': 'PersonalAgro-TileRelay/1.0' }
            });
            if (!upstream.ok) continue;
            const contentType = upstream.headers.get('content-type') || '';
            if (!contentType.includes('image')) continue;

            const buf = Buffer.from(await upstream.arrayBuffer());
            if (buf.length === 0) continue;

            setCachedTile(cacheKey, buf);
            res.setHeader('Content-Type', 'image/png');
            res.setHeader('Cache-Control', 'public, max-age=3600');
            return res.status(200).send(buf);
        } catch {
            // tenta próximo provedor de tile antes do fallback transparente
        }
    }

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(EMPTY_TILE_PNG);
});

app.get('/api/rotacao/csv', (req, res) => {
    const csvPath = path.resolve(__dirname, 'data', 'nasa_goias_baseline.csv');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="nasa_goias_baseline.csv"');
    res.sendFile(csvPath, (err) => {
        if (err && !res.headersSent) {
            console.error('Erro ao enviar CSV:', err);
            res.status(404).json({ ok: false, erro: 'Arquivo CSV não encontrado.' });
        }
    });
});

app.post('/api/rotacao/simular', async (req, res) => {
    try {
        const payload = req.body || {};
        const resultado = await avaliarRotacaoNasa(payload);
        const pulsoAtualizado = payload.registrar === false
            ? resultado.pulso_regional
            : registrarSinalAnonimo({
                municipioKey: resultado.contexto.municipio_key,
                culturaAnterior: resultado.contexto.cultura_anterior,
                prioridade: resultado.contexto.prioridade,
                planoEscolhido: resultado.ranking?.[0]?.titulo
            });
        res.json({
            ...resultado,
            pulso_regional: pulsoAtualizado,
            whatsapp_texto: formatarRotacaoWhatsApp(resultado)
        });
    } catch (err) {
        console.error('Erro ao simular rotação:', err);
        res.status(500).json({ ok: false, erro: 'Não foi possível calcular o plano agora.' });
    }
});

// Página com o QR Code do WhatsApp em imagem real (auto-atualiza a cada 40s).
// PROTEGIDA POR TOKEN: quem escanear o QR vincula o número do bot a outro
// celular (sequestro de sessão). Só o dono, com o QR_TOKEN do .env, pode ver.
app.get('/qr', qrRateLimit, async (req, res) => {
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
            // NUNCA loga o token inteiro: log é lido por gente e fica em arquivo.
            console.log(`🔐 QR protegido por token (/qr?token=***${process.env.QR_TOKEN.slice(-3)})`);
        } else {
            console.log('⚠️ QR_TOKEN não definido no .env — a rota /qr está BLOQUEADA. Defina QR_TOKEN para usar.');
        }
    });
}
