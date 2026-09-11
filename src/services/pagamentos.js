/**
 * Pagamentos fase 2 — Mercado Pago (Checkout Pro / Preferences).
 * - QUERO VIP gera (ou reaproveita) um link de pagamento real: Pix ou cartão.
 * - Sem token e sem link manual: retorna null e o bot cai no Pix manual.
 * - /pago <id> (dono) consulta o status e libera o VIP se aprovado.
 * Nenhuma chave é logada. Cache local em data/ (fora do git).
 */
import fs from 'fs';
import path from 'path';

const MP_API = 'https://api.mercadopago.com';
const CACHE_PATH = path.resolve('./data/mp_links.json');
const CACHE_MS = 24 * 60 * 60 * 1000;

export function precoVip() {
    const v = Number(String(process.env.VIP_PRECO || '84.99').replace(',', '.'));
    return v > 0 ? Math.round(v * 100) / 100 : 84.99;
}

// Corpo da preferência: rastreável por número (external_reference vip_<numero>)
export function montarPreferencia(numero) {
    return {
        items: [{
            title: 'VIP Zé Agro — mensalidade',
            quantity: 1,
            unit_price: precoVip(),
            currency_id: 'BRL'
        }],
        metadata: { produto: 'vip_mensal', whatsapp: String(numero || '') },
        external_reference: `vip_${numero || 'avulso'}`
    };
}

function carregarCache() {
    try {
        return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf-8'));
    } catch {
        return {};
    }
}

function salvarCache(cache) {
    try {
        fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
        fs.writeFileSync(CACHE_PATH, JSON.stringify(cache));
    } catch (e) {
        console.error('Erro ao salvar cache MP:', e.message);
    }
}

export async function criarPreferenciaMP(numero) {
    const token = process.env.MP_ACCESS_TOKEN || '';
    if (!token) return null;
    try {
        const resp = await fetch(`${MP_API}/checkout/preferences`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify(montarPreferencia(numero))
        });
        if (!resp.ok) {
            console.error(`MP preferência falhou: HTTP ${resp.status}`);
            return null;
        }
        const j = await resp.json();
        if (!j.init_point) {
            console.error('MP preferência sem init_point.');
            return null;
        }
        return { id: j.id || null, link: j.init_point };
    } catch (e) {
        console.error('Erro ao criar preferência MP:', e.message);
        return null;
    }
}

// Ordem: link manual do dono > cache 24h por número > cria via API > null (Pix manual)
export async function obterLinkPagamento(numero) {
    if (process.env.MP_PREFERENCE_LINK) {
        return { link: process.env.MP_PREFERENCE_LINK, origem: 'manual' };
    }
    const agora = Date.now();
    const cache = carregarCache();
    const item = cache[String(numero || '')];
    if (item && agora - (item.ts || 0) < CACHE_MS && item.link) {
        return { link: item.link, origem: 'cache' };
    }
    const nova = await criarPreferenciaMP(numero);
    if (nova?.link) {
        cache[String(numero || '')] = { link: nova.link, ts: agora };
        salvarCache(cache);
        return { ...nova, origem: 'api' };
    }
    return null;
}

// Extrai ID numérico de pagamento de um texto/link colado pelo usuário
export function extrairIdPagamento(texto) {
    const m = String(texto || '').match(/(\d{9,})/);
    return m ? m[1] : null;
}

// Consulta status real: approved | pending | rejected | ... (null se falhar)
export async function consultarPagamentoMP(id) {
    const token = process.env.MP_ACCESS_TOKEN || '';
    if (!token || !id) return null;
    try {
        const resp = await fetch(`${MP_API}/v1/payments/${encodeURIComponent(id)}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!resp.ok) {
            console.error(`MP consulta falhou: HTTP ${resp.status}`);
            return null;
        }
        const j = await resp.json();
        return {
            id: j.id,
            status: j.status || null,
            status_detail: j.status_detail || null,
            valor: j.transaction_amount ?? null,
            meio: j.payment_method_id || null,
            referencia: j.external_reference || null
        };
    } catch (e) {
        console.error('Erro ao consultar pagamento MP:', e.message);
        return null;
    }
}
