/**
 * Camada de provedores de IA com FAILOVER (tudo no free tier, sem cartão).
 * Ordem: Groq (rápido) → Gemini (cota gigante) → Cerebras (1M tokens/dia).
 * Todos falam o protocolo OpenAI-compatível (/chat/completions) com tool calling.
 *
 * - Provedor sem chave é pulado em silêncio (log 1x).
 * - Erro 429/5xx/timeout/quota → cooldown curto e tenta o próximo.
 * - Erro de auth (401/403) → cooldown longo + log alto (chave precisa de atenção).
 * - Cada resposta loga tokens reais (usage) em data/ai_uso.json (fora do git).
 */

import fs from 'fs';
import path from 'path';

const USO_DIR = './data';
const USO_FILE = 'ai_uso.json';
const cooldowns = new Map(); // provedor -> timestamp(ms) até quando esperar
const avisadoSemChave = new Set();

function usoPath() {
    return path.resolve(process.env.AI_USO_PATH || `${USO_DIR}/${USO_FILE}`);
}

function hojeSP() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}

export function provedoresConfig() {
    return [
        {
            id: 'groq',
            base: 'https://api.groq.com/openai/v1',
            key: process.env.GROQ_API_KEY || '',
            keyEnv: 'GROQ_API_KEY',
            reasoningEffort: true, // gpt-oss aceita reasoning_effort (low economiza ~280 tokens por chamada)
            models: {
                router: process.env.GROQ_MODEL_ROUTER || 'openai/gpt-oss-20b',
                main: process.env.GROQ_MODEL_MAIN || 'openai/gpt-oss-120b',
                format: process.env.GROQ_MODEL_FORMAT || 'openai/gpt-oss-20b',
                leve: process.env.GROQ_MODEL_LEVE || 'openai/gpt-oss-20b'
            }
        },
        {
            id: 'gemini',
            base: 'https://generativelanguage.googleapis.com/v1beta/openai',
            key: process.env.GEMINI_API_KEY || '',
            keyEnv: 'GEMINI_API_KEY',
            models: {
                router: 'gemini-2.5-flash',
                main: 'gemini-2.5-flash',
                format: 'gemini-2.5-flash',
                leve: 'gemini-2.5-flash'
            }
        },
        {
            id: 'cerebras',
            base: 'https://api.cerebras.ai/v1',
            key: process.env.CEREBRAS_API_KEY || '',
            keyEnv: 'CEREBRAS_API_KEY',
            trimHistory: 4, // free tier tem contexto menor — manda só o essencial
            models: {
                router: process.env.CEREBRAS_MODEL_ROUTER || 'qwen-3.8-27b',
                main: process.env.CEREBRAS_MODEL_MAIN || 'gpt-oss-120b',
                format: process.env.CEREBRAS_MODEL_FORMAT || 'qwen-3.8-27b',
                leve: process.env.CEREBRAS_MODEL_LEVE || 'qwen-3.8-27b'
            }
        }
    ];
}

export function provedoresDisponiveis() {
    const agora = Date.now();
    return provedoresConfig().filter((p) => {
        if (!p.key) {
            if (!avisadoSemChave.has(p.id)) {
                console.log(`⚠️ Provedor ${p.id} sem chave — pulando (adicione ${p.keyEnv} no .env para ativar).`);
                avisadoSemChave.add(p.id);
            }
            return false;
        }
        if ((cooldowns.get(p.id) || 0) > agora) return false;
        return true;
    });
}

// Classifica o erro: 'proximo' tenta outro provedor; esperaMs diz quanto punir este.
export function classificarErro(status, message = '') {
    const m = String(message || '').toLowerCase();
    if (/resposta sem conte[uú]do|tool_use_failed|failed to call a function/i.test(m)) {
        return { acao: 'proximo', esperaMs: 0, motivo: 'resposta vazia/tool_use_failed (sem cooldown)' };
    }
    if (status === 401 || status === 403 || /invalid api key|incorrect api key|unauthorized|authentication|permission_denied|account_deactivated|api key not valid/.test(m)) {
        return { acao: 'proximo', esperaMs: 24 * 60 * 60 * 1000, motivo: 'auth (confere a chave)' };
    }
    if (status === 404 || /model_not_found|model not found|does not exist|not_found.*model/.test(m)) {
        return { acao: 'proximo', esperaMs: 60 * 60 * 1000, motivo: 'modelo não encontrado (nome pode estar velho)' };
    }
    if (status === 402 || /payment required|billing|quota.*exceed|credit/.test(m)) {
        return { acao: 'proximo', esperaMs: 60 * 60 * 1000, motivo: 'cota/pagamento — ver aba billing do provedor' };
    }
    if (status === 400) {
        return { acao: 'proximo', esperaMs: 5 * 60 * 1000, motivo: 'requisição rejeitada (formato?)' };
    }
    return { acao: 'proximo', esperaMs: 45 * 1000, motivo: status ? `HTTP ${status}` : 'rede/timeout' };
}

function estimarUso(messages, content) {
    const chars = JSON.stringify(messages || []).length + String(content || '').length;
    const total = Math.round(chars / 4);
    return { in: total, out: Math.round(String(content || '').length / 4) };
}

function carregarUso() {
    try {
        return JSON.parse(fs.readFileSync(usoPath(), 'utf-8'));
    } catch {
        return {};
    }
}

function salvarUso(u) {
    try {
        fs.mkdirSync(path.dirname(usoPath()), { recursive: true });
        fs.writeFileSync(usoPath(), JSON.stringify(u));
    } catch (e) {
        console.error('Erro ao salvar uso de IA:', e.message);
    }
}

export function registrarUso(provider, uso) {
    const u = carregarUso();
    const hoje = hojeSP();
    u[hoje] = u[hoje] || {};
    const p = (u[hoje][provider] = u[hoje][provider] || { req: 0, in: 0, out: 0 });
    p.req += 1;
    p.in += uso?.in || 0;
    p.out += uso?.out || 0;
    salvarUso(u);
}

// Últimos N dias de uso (para o /custos)
export function lerUso(dias = 7) {
    const u = carregarUso();
    const datas = Object.keys(u).sort().slice(-dias);
    const totais = {};
    for (const d of datas) {
        for (const [prov, v] of Object.entries(u[d] || {})) {
            totais[prov] = totais[prov] || { req: 0, in: 0, out: 0 };
            totais[prov].req += v.req || 0;
            totais[prov].in += v.in || 0;
            totais[prov].out += v.out || 0;
        }
    }
    return { dias: datas.map((d) => ({ data: d, provedores: u[d] })), totais };
}

/**
 * Chamada de chat com failover automático.
 * purpose: 'router' | 'main' | 'format' | 'leve' (define o modelo em cada provedor).
 * Retorna { message, provider, model, usage } no formato OpenAI (message com content/tool_calls).
 */
export async function chatCompletions({ purpose = 'main', messages, tools, tool_choice, temperature = 0.7, max_tokens = 400, reasoning }) {
    const candidatos = provedoresDisponiveis();
    if (candidatos.length === 0) {
        throw new Error('Nenhum provedor de IA disponível (sem chave ou todos em cooldown).');
    }

    let ultimoErro = null;
    for (const p of candidatos) {
        const model = p.models[purpose] || p.models.main;
        let msgs = messages;
        if (p.trimHistory && Array.isArray(msgs) && msgs.length > p.trimHistory + 1) {
            msgs = [msgs[0], ...msgs.slice(-p.trimHistory)];
        }
        try {
            const body = { model, messages: msgs, temperature, max_tokens };
            if (reasoning && p.reasoningEffort) body.reasoning_effort = reasoning;
            if (Array.isArray(tools) && tools.length > 0) {
                body.tools = tools;
                if (tool_choice) body.tool_choice = tool_choice;
            }
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 90000);
            let resp;
            try {
                resp = await fetch(`${p.base}/chat/completions`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${p.key}` },
                    body: JSON.stringify(body),
                    signal: ctrl.signal
                });
            } finally {
                clearTimeout(timer);
            }
            if (!resp.ok) {
                const txt = await resp.text().catch(() => '');
                throw Object.assign(new Error(`${p.id}/${model} HTTP ${resp.status}: ${txt.slice(0, 200)}`), { status: resp.status });
            }
            const data = await resp.json();
            const msg = data.choices?.[0]?.message;
            if (!msg) throw new Error(`${p.id}: resposta sem message`);
            const finish = data.choices?.[0]?.finish_reason || '?';
            const temTexto = typeof msg.content === 'string' && msg.content.trim().length > 0;
            const temTools = Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0;
            if (!temTexto && !temTools) {
                throw new Error(`${p.id}: resposta sem conteúdo (out:${data.usage?.completion_tokens ?? 0}, fim:${finish})`);
            }
            const uso = data.usage
                ? { in: data.usage.prompt_tokens || 0, out: data.usage.completion_tokens || 0 }
                : estimarUso(msgs, msg.content);
            registrarUso(p.id, uso);
            console.log(`🤖 IA via ${p.id}/${model} (${purpose}) — in:${uso.in} out:${uso.out} fim:${finish}`);
            return { message: msg, provider: p.id, model, usage: uso, finish };
        } catch (e) {
            ultimoErro = e;
            const status = e?.status;
            const cls = classificarErro(status, e?.message);
            cooldowns.set(p.id, Date.now() + cls.esperaMs);
            console.error(`⚠️ IA ${p.id} falhou (${cls.motivo}) — tentando próximo provedor...`);
        }
    }
    throw ultimoErro;
}
