// Cotação de preços da CEASA (página oficial CEASA-PR, atualizada diariamente)
// Parser tolerante da tabela HTML + cache de 12h (preço muda 1x por dia).
// Guarda o fechamento do dia anterior em data/ pra calcular a tendência (↑↓%).
import fs from 'fs';
import path from 'path';

const marketCache = new Map();
const TTL_MS = 12 * 60 * 60 * 1000;
const URL_CEASA = 'https://celepar7.pr.gov.br/ceasa/hoje.asp';
const HISTORICO_PATH = path.resolve('./data/precos_anteriores.json');

function carregarHistorico() {
    try {
        return JSON.parse(fs.readFileSync(HISTORICO_PATH, 'utf8'));
    } catch {
        return null;
    }
}

function salvarHistorico(historico) {
    try {
        fs.mkdirSync(path.dirname(HISTORICO_PATH), { recursive: true });
        fs.writeFileSync(HISTORICO_PATH, JSON.stringify(historico, null, 1));
    } catch (e) {
        console.error('Erro ao salvar histórico de preços:', e.message);
    }
}

function calcularTendencia(nomeProduto, precoHoje, historico) {
    if (!historico || !precoHoje) return null;
    const anterior = historico.precos?.[nomeProduto];
    const hoje = parseFloat(precoHoje.replace(',', '.'));
    if (anterior === undefined || !hoje || anterior <= 0) return null;
    const variacao = Math.round(((hoje - anterior) / anterior) * 100);
    if (variacao === 0) return 'estável';
    return variacao > 0 ? `↑${variacao}%` : `↓${Math.abs(variacao)}%`;
}

function removerAcentos(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

async function buscarTabelaCeasa() {
    const resp = await fetch(URL_CEASA, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!resp.ok) throw new Error(`CEASA indisponível: ${resp.status}`);

    // A página usa encoding latin1
    const html = new TextDecoder('latin1').decode(await resp.arrayBuffer());

    // Data da cotação
    const dataMatch = html.match(/Cota[çc][ãa]o dos Produtos[\s\S]{0,400}?(\d{2}\/\d{2}\/\d{4})/i);
    const data = dataMatch ? dataMatch[1] : new Date().toLocaleDateString('pt-BR');

    // Converte células de tabela em texto com separador |
    const texto = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<\/t[dh]>/gi, '|')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ');

    // Linhas de produto: NOME MAIÚSCULO + embalagem (cx/kg/sc...) | 5 preços
    const linhas = texto.split('|').map(s => s.replace(/\s+/g, ' ').trim());
    const produtos = [];
    const regexPreco = /^[\d\.,]+$|^-$/;
    const PACK = /\b(cx|sc|kg|dz|un|unid|maço|maco|bd|fd|penca|milheiro|bandeja|caixa|saca|dúzia|duzia|ramo|lat|pote|buquê|buque|mil)\b/i;
    const ehProduto = (celula) => {
        if (!celula || !PACK.test(celula) || celula.length > 80) return false;
        const semEmbalagem = celula.replace(PACK, '');
        // Nome do produto em CAIXA ALTA (pelo menos 3 maiúsculas seguidas) e não é cabeçalho
        return /[A-ZÀ-Ü]{3,}/.test(semEmbalagem) && !/^(preço|produto)/i.test(semEmbalagem.trim());
    };

    for (let i = 0; i < linhas.length; i++) {
        const celula = linhas[i];
        if (ehProduto(celula)) {
            const p1 = linhas[i + 1], p2 = linhas[i + 2], p3 = linhas[i + 3], p4 = linhas[i + 4], p5 = linhas[i + 5];
            if ([p1, p2, p3, p4, p5].every(p => p !== undefined && regexPreco.test(p))) {
                produtos.push({
                    nome: celula,
                    curitiba: p1, maringa: p2, londrina: p3, foz: p4, cascavel: p5
                });
                i += 5;
            }
        }
    }

    if (produtos.length === 0) throw new Error('Não consegui ler a tabela de cotações');
    return { data, mercado: 'CEASA-PR', produtos };
}

function precoValido(p) {
    return p && p !== '-' && parseFloat(p.replace(',', '.')) > 0;
}

export async function consultarPrecoCeasa(produto) {
    try {
        const chave = 'tabela_diaria';
        let tabela = marketCache.get(chave);
        if (!tabela || (Date.now() - tabela.ts) > TTL_MS) {
            tabela = { ts: Date.now(), dados: await buscarTabelaCeasa() };
            marketCache.set(chave, tabela);
        }

        const busca = removerAcentos(produto.trim().toUpperCase());
        const termos = busca.split(/\s+/).filter(t => t.length > 2);

        // Histórico do fechamento anterior pra tendência
        const historico = carregarHistorico();
        const historicoValido = historico && historico.data !== tabela.dados.data ? historico : null;

        // Salva o fechamento de HOJE (vira o "dia anterior" de amanhã)
        const precosHoje = {};
        for (const p of tabela.dados.produtos) {
            if (precoValido(p.curitiba)) {
                precosHoje[removerAcentos(p.nome)] = parseFloat(p.curitiba.replace(',', '.'));
            }
        }
        salvarHistorico({ data: tabela.dados.data, precos: precosHoje });

        // Score: quantos termos do produto batem
        const resultados = tabela.dados.produtos
            .map(p => {
                const nome = removerAcentos(p.nome);
                const score = termos.filter(t => nome.includes(t)).length;
                return { ...p, score };
            })
            .filter(p => p.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);

        if (resultados.length === 0) {
            return {
                encontrado: false,
                data: tabela.dados.data,
                mercado: tabela.dados.mercado,
                mensagem: `Não encontrei '${produto}' na cotação de hoje (${tabela.dados.data}). Tenta outro nome (ex: tomate, alface, batata, cebola, banana).`
            };
        }

        return {
            encontrado: true,
            data: tabela.dados.data,
            mercado: tabela.dados.mercado,
            produtos: resultados.map(p => ({
                nome: p.nome,
                tendencia: calcularTendencia(removerAcentos(p.nome), p.curitiba, historicoValido),
                precos: {
                    curitiba: precoValido(p.curitiba) ? `R$ ${p.curitiba}` : null,
                    maringa: precoValido(p.maringa) ? `R$ ${p.maringa}` : null,
                    londrina: precoValido(p.londrina) ? `R$ ${p.londrina}` : null,
                    foz: precoValido(p.foz) ? `R$ ${p.foz}` : null,
                    cascavel: precoValido(p.cascavel) ? `R$ ${p.cascavel}` : null
                }
            }))
        };
    } catch (error) {
        console.error('Erro na cotação CEASA:', error.message);
        return {
            encontrado: false,
            mensagem: 'Não consegui consultar a cotação agora. Tenta de novo em alguns minutos.'
        };
    }
}
