import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SIGNALS_PATH = path.resolve(__dirname, '../data/community_signals.json');

function carregarArquivo() {
    try {
        const raw = fs.readFileSync(SIGNALS_PATH, 'utf-8');
        return JSON.parse(raw);
    } catch {
        return { atualizado_em: new Date().toISOString(), regioes: {} };
    }
}

function salvarArquivo(data) {
    try {
        data.atualizado_em = new Date().toISOString();
        fs.writeFileSync(SIGNALS_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
        console.error('Aviso ao salvar sinais regionais:', err.message);
    }
}

/**
 * Normaliza chaves de municípios para o formato padrão (ex.: "Rio Verde" -> "rio_verde").
 */
export function normalizarMunicipioKey(input) {
    const clean = String(input || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');

    if (clean.includes('rio_verde')) return 'rio_verde';
    if (clean.includes('jatai')) return 'jatai';
    if (clean.includes('cristalina')) return 'cristalina';
    if (clean.includes('itaguaru')) return 'itaguaru';
    if (clean.includes('anapolis')) return 'anapolis';
    if (clean.includes('goiania')) return 'goiania';
    return clean || 'rio_verde';
}

/**
 * Retorna o pulso agregado da microrregião, sem qualquer dado pessoal.
 */
export function obterPulsoRegional(municipioKey) {
    const key = normalizarMunicipioKey(municipioKey);
    const db = carregarArquivo();
    const regiao = db.regioes?.[key];

    if (!regiao) {
        return {
            municipio_key: key,
            municipio: key,
            culturas_em_alta: ['Soja', 'Milho', 'Braquiária'],
            alerta_fitossanitario: 'Acompanhar pressão regional de pragas de solo e evitar repetição da mesma cultura.',
            tendencia_solo_agua: 'Produtores buscando maior cobertura vegetal para conservar água no perfil do solo.',
            total_relatos_regiao: 0
        };
    }

    return {
        municipio_key: key,
        ...regiao
    };
}

/**
 * Registra apenas contadores agregados da consulta (sem telefone, nome ou JID).
 */
export function registrarSinalAnonimo({ municipioKey, culturaAnterior, prioridade, planoEscolhido }) {
    const key = normalizarMunicipioKey(municipioKey);
    const db = carregarArquivo();
    if (!db.regioes) db.regioes = {};

    const atual = db.regioes[key] || {
        municipio: key,
        culturas_em_alta: [],
        alerta_fitossanitario: 'Evitar plantio sucessivo da mesma família botânica.',
        tendencia_solo_agua: 'Monitoramento regional de conservação de água e cobertura de solo.',
        total_relatos_regiao: 0,
        contagem_prioridades: { agua: 0, solo: 0, renda: 0, pragas: 0 },
        planos_mais_buscados: {}
    };

    atual.total_relatos_regiao = (atual.total_relatos_regiao || 0) + 1;

    if (prioridade) {
        if (!atual.contagem_prioridades) atual.contagem_prioridades = {};
        atual.contagem_prioridades[prioridade] = (atual.contagem_prioridades[prioridade] || 0) + 1;
    }

    if (planoEscolhido) {
        if (!atual.planos_mais_buscados) atual.planos_mais_buscados = {};
        atual.planos_mais_buscados[planoEscolhido] = (atual.planos_mais_buscados[planoEscolhido] || 0) + 1;
    }

    if (culturaAnterior) {
        const formatada = String(culturaAnterior).trim();
        if (formatada && !atual.culturas_em_alta.includes(formatada)) {
            atual.culturas_em_alta = [formatada, ...atual.culturas_em_alta].slice(0, 4);
        }
    }

    db.regioes[key] = atual;
    salvarArquivo(db);
    return obterPulsoRegional(key);
}
