/**
 * Busca de produtos via DuckDuckGo HTML.
 * Rate limitado a 1 busca por 60s pra não levar CAPTCHA.
 * Retorna links reais — o produtor clica e vê preço na hora.
 * SEMPRE com fonte verificável (nunca inventamos link nem preço).
 */

const DDG_URL = 'https://html.duckduckgo.com/html/';
const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9',
    'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8',
    'Referer': 'https://duckduckgo.com/'
};

let lastSearchTime = 0;
const MIN_INTERVAL_MS = 60_000; // 1 busca por minuto

function normalizeQuery(raw) {
    return raw
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\b(nem|neem)\b/g, 'neem')
        .replace(/\b(pulver)\b/g, 'pulverizacao')
        .replace(/\b(adubo|fertil)\b/g, 'fertilizante')
        .replace(/\b(matar|matO|capina)\b/g, 'herbicida')
        .replace(/\b(drip|gotej)\b/g, 'irrigacao gotejamento')
        .replace(/\b(bomba\b.*(?:agua|irrigac))/g, 'bomba irrigacao')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function detectarMarketplace(url) {
    if (url.includes('mercadolivre')) return 'Mercado Livre';
    if (url.includes('agrofy')) return 'Agrofy';
    if (url.includes('amazon')) return 'Amazon';
    if (url.includes('magalu') || url.includes('magazineluiza')) return 'Magazine Luiza';
    if (url.includes('shopee')) return 'Shopee';
    try { return new URL(url).hostname.replace('www.', '').split('.')[0]; }
    catch { return 'Loja'; }
}

function extrairResultados(html) {
    const allResults = [...html.matchAll(
        /class="result__a"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g
    )];

    const produtos = [];
    const seen = new Set();

    for (const m of allResults) {
        const rawUrl = m[1];
        const titleHtml = m[2];

        let link;
        if (rawUrl.includes('uddg=')) {
            link = decodeURIComponent(rawUrl.split('uddg=')[1].split('&')[0]);
        } else {
            link = rawUrl;
        }

        // Pula anúncios DDG
        if (link.includes('duckduckgo.com/y.js') || link.includes('ad_domain')) continue;

        // Pula blogs/artigos
        if (/\/(blog|onde-comprar|analise|review|dicas|guia|tutorial)\//i.test(link)) continue;

        const key = link.replace(/^https?:\/\//, '').split('?')[0];
        if (seen.has(key)) continue;
        seen.add(key);

        const titulo = titleHtml.replace(/<[^>]*>/g, '').trim();
        if (!titulo || titulo.length < 5) continue;

        produtos.push({
            nome: titulo,
            link,
            marketplace: detectarMarketplace(link)
        });
    }

    return produtos;
}

export async function searchProduto(rawQuery, limit = 3) {
    const query = normalizeQuery(rawQuery);
    if (!query || query.length < 2) return [];

    // Rate limiter — 1 busca por 60s
    const agora = Date.now();
    if (agora - lastSearchTime < MIN_INTERVAL_MS) {
        console.log('🔍 Busca: rate limit (aguarde 60s entre buscas)');
        return [];
    }
    lastSearchTime = agora;

    try {
        // Busca primária: "comprar [query]"
        const searchUrl = `${DDG_URL}?q=${encodeURIComponent('comprar ' + query)}`;
        const resp = await fetch(searchUrl, {
            method: 'GET',
            headers: HEADERS
        });

        if (resp.status === 202) {
            // CAPTCHA detectado — retorna vazio (LLM lida honestamente)
            console.log('🔍 Busca: CAPTCHA do DDG — tente novamente em 1 min');
            return [];
        }

        if (!resp.ok) {
            console.error(`🔍 Busca DDG HTTP ${resp.status}`);
            return [];
        }

        const html = await resp.text();
        let produtos = extrairResultados(html);

        // Se primária não achou, tenta sem "comprar"
        if (produtos.length === 0) {
            await new Promise(r => setTimeout(r, 3000));
            const resp2 = await fetch(`${DDG_URL}?q=${encodeURIComponent(query)}`, {
                method: 'GET', headers: HEADERS
            });
            if (resp2.ok && resp2.status !== 202) {
                const html2 = await resp2.text();
                produtos = extrairResultados(html2);
            }
        }

        const resultado = produtos.slice(0, limit);
        console.log(`🔍 Busca: ${resultado.length} produto(s) pra "${rawQuery}"`);
        return resultado;

    } catch (err) {
        console.error('Erro na busca de produto:', err.message);
        return [];
    }
}

export function formatarProdutos(produtos) {
    if (!produtos || produtos.length === 0) return null;

    return produtos.map((p, i) =>
        `*${i + 1}. ${p.nome}*\n🏪 ${p.marketplace}\n🔗 ${p.link}`
    ).join('\n\n');
}
