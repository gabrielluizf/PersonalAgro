/**
 * Busca de produtos — duas camadas:
 * 1. Catálogo curado (offline, instantâneo) — 30+ produtos agro mais buscados
 * 2. Brave Search API (free tier, 2000 buscas/mês) — pra produtos fora do catálogo
 * 3. URL de busca construída (honesto, clicável) — último recurso
 *
 * NUNCA inventa link nem preço — sempre com fonte verificável.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Carrega catálogo (funciona offline, zero custo)
let CATALOGO = {};
try {
    const raw = readFileSync(join(__dirname, '..', 'config', 'product_catalog.json'), 'utf-8');
    CATALOGO = JSON.parse(raw);
} catch (e) {
    console.error('⚠️ Catálogo de produtos não encontrado:', e.message);
}

const BRAVE_API_KEY = process.env.BRAVE_API_KEY || '';
const BRAVE_URL = 'https://api.search.brave.com/res/v1/web/search';

function normalizeQuery(raw) {
    return raw
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/\b(nem|neem)\b/g, 'neem')
        .replace(/\b(pulver)\b/g, 'pulverizador costal')
        .replace(/\b(adubo|fertil)\b/g, 'adubo npk')
        .replace(/\b(matar|matO|capina)\b/g, 'herbicida')
        .replace(/\b(drip|gotej)\b/g, 'gotejamento')
        .replace(/\b(bomba\b.*(?:agua|irrigac))/g, 'bomba de irrigacao')
        .replace(/\b(ra\b.*(?:boi|vaca|gado|bovina))/g, 'ra ox')
        .replace(/\b(sal mineral|suplemento mineral)/g, 'sal mineral')
        .replace(/\b(carrapato|carrapaticida)/g, 'carrapaticida')
        .replace(/\b(glyphosate|glifosato)/g, 'herbicida glyphosate')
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

/**
 * Camada 1: Busca no catálogo curado (instantâneo, offline).
 */
function buscarNoCatalogo(query) {
    const normalizada = normalizeQuery(query);

    // Busca exata primeiro
    if (CATALOGO[normalizada]) {
        const item = CATALOGO[normalizada];
        return {
            nome: item.nome,
            categoria: item.categoria,
            links: item.links,
            dica: item.dica,
            fonte: 'catálogo'
        };
    }

    // Busca parcial (chave contém a query ou vice-versa)
    for (const [chave, item] of Object.entries(CATALOGO)) {
        if (chave.includes(normalizada) || normalizada.includes(chave)) {
            return {
                nome: item.nome,
                categoria: item.categoria,
                links: item.links,
                dica: item.dica,
                fonte: 'catálogo'
            };
        }
    }

    // Busca por categoria
    for (const [chave, item] of Object.entries(CATALOGO)) {
        if (item.categoria && normalizada.includes(item.categoria)) {
            return {
                nome: item.nome,
                categoria: item.categoria,
                links: item.links,
                dica: item.dica,
                fonte: 'catálogo'
            };
        }
    }

    return null;
}

/**
 * Camada 2: Brave Search API (free tier: 2000 buscas/mês).
 */
async function buscarNoBrave(query) {
    if (!BRAVE_API_KEY) return null;

    try {
        const resp = await fetch(`${BRAVE_URL}?q=${encodeURIComponent('comprar ' + query)}&count=5&search_lang=pt-br&country=br`, {
            headers: {
                'Accept': 'application/json',
                'Accept-Encoding': 'gzip',
                'X-Subscription-Token': BRAVE_API_KEY
            }
        });

        if (!resp.ok) {
            console.error(`Brave API ${resp.status}`);
            return null;
        }

        const data = await resp.json();
        const results = data.web?.results || [];

        if (results.length === 0) return null;

        const produtos = results
            .filter(r => r.url && !r.url.includes('youtube.com'))
            .slice(0, 3)
            .map(r => ({
                nome: r.title?.replace(/<[^>]*>/g, '').trim() || '',
                link: r.url,
                marketplace: detectarMarketplace(r.url),
                snippet: r.description?.replace(/<[^>]*>/g, '').trim() || ''
            }));

        console.log(`🔍 Brave: ${produtos.length} resultado(s) pra "${query}"`);
        return produtos;

    } catch (err) {
        console.error('Erro Brave API:', err.message);
        return null;
    }
}

/**
 * Camada 3: URL de busca construída (honesto — o produtor clica e vê).
 */
function construirURLs(query) {
    const q = encodeURIComponent(query);
    return [
        { nome: `Buscar "${query}" no Mercado Livre`, link: `https://lista.mercadolivre.com.br/${q.replace(/%20/g, '-')}`, marketplace: 'Mercado Livre' },
        { nome: `Buscar "${query}" no Agrofy`, link: `https://www.agrofy.com.br/busca?q=${q}`, marketplace: 'Agrofy' }
    ];
}

/**
 * Função principal — busca em camadas com fallback inteligente.
 */
export async function searchProduto(rawQuery, limit = 3) {
    if (!rawQuery || rawQuery.length < 2) return [];

    // Camada 1: Catálogo curado (instantâneo)
    const catalogo = buscarNoCatalogo(rawQuery);
    if (catalogo) {
        console.log(`📦 Catálogo: "${catalogo.nome}" (${catalogo.fonte})`);
        return catalogo.links.slice(0, limit).map(l => ({
            nome: catalogo.nome,
            link: l.url,
            marketplace: l.loja,
            dica: catalogo.dica
        }));
    }

    // Camada 2: Brave Search API
    const brave = await buscarNoBrave(rawQuery);
    if (brave && brave.length > 0) {
        return brave.slice(0, limit);
    }

    // Camada 3: URLs construídas (honesto)
    console.log(`🔗 URLs construídas pra "${rawQuery}"`);
    return construirURLs(rawQuery).slice(0, limit);
}

/**
 * Formata resultados pro WhatsApp.
 * Inclui dica do catálogo quando disponível (diferencial de valor).
 */
export function formatarProdutos(produtos) {
    if (!produtos || produtos.length === 0) return null;

    const linhas = produtos.map((p, i) => {
        let texto = `*${i + 1}. ${p.nome}*\n🏪 ${p.marketplace}\n🔗 ${p.link}`;
        if (p.dica) texto += `\n💡 *Dica:* ${p.dica}`;
        return texto;
    });

    return linhas.join('\n\n');
}
