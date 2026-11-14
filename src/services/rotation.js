import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { normalizarMunicipioKey, obterPulsoRegional } from './communitySignals.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASELINE_PATH = path.resolve(__dirname, '../data/nasa_goias_baseline.json');

export const SOLOS_CERRADO = {
    argiloso_fertil: {
        key: 'argiloso_fertil',
        nome: 'Terra Argilosa Boa (Latossolo)',
        cad_mm_cm: 1.4,
        retencao_label: 'Alta retenção de água',
        fator_agua: 1.0,
        fator_compactacao: 0.75,
        resumo: 'Segura bem a umidade na raiz, mas compacta fácil se repetir a mesma raiz.'
    },
    medio_cerrado: {
        key: 'medio_cerrado',
        nome: 'Terra Mista de Cerrado',
        cad_mm_cm: 1.0,
        retencao_label: 'Retenção média de água',
        fator_agua: 0.85,
        fator_compactacao: 0.65,
        resumo: 'Equilibrada para grãos, mas perde umidade rápido sem cobertura de palhada.'
    },
    arenoso_seco: {
        key: 'arenoso_seco',
        nome: 'Terra Arenosa (Seca Rápido)',
        cad_mm_cm: 0.6,
        retencao_label: 'Baixa retenção de água',
        fator_agua: 0.65,
        fator_compactacao: 0.35,
        resumo: 'Esquenta e seca rápido nos veranicos; exige raiz profunda e palhada contínua.'
    },
    degradado_compactado: {
        key: 'degradado_compactado',
        nome: 'Terra Cansada / Sem Palhada',
        cad_mm_cm: 0.75,
        retencao_label: 'Baixa infiltração no solo',
        fator_agua: 0.68,
        fator_compactacao: 0.95,
        resumo: 'Pouca matéria orgânica e camada dura; precisa de descompactação biológica e nitrogênio.'
    }
};

export const CULTURAS_CERRADO = {
    soja: {
        key: 'soja',
        nome: 'Soja',
        familia: 'leguminosa',
        papel: 'Comercial (proteína / renda)',
        ciclo_dias: 115,
        demanda_agua_mm: 550,
        tolerancia_seca: 3,
        tolerancia_calor: 3,
        fixa_nitrogenio_kg_ha: 90,
        aporte_palhada_t_ha: 2.5,
        profundidade_raiz_cm: 45,
        retorno_economico: 5,
        quebra_nematoides: false,
        pragas_comuns: ['Ferrugem-asiática', 'Percevejo-marrom', 'Nematoides']
    },
    milho: {
        key: 'milho',
        nome: 'Milho',
        familia: 'graminea',
        papel: 'Comercial + boa palhada',
        ciclo_dias: 125,
        demanda_agua_mm: 580,
        tolerancia_seca: 3,
        tolerancia_calor: 3,
        fixa_nitrogenio_kg_ha: -45,
        aporte_palhada_t_ha: 6.5,
        profundidade_raiz_cm: 75,
        retorno_economico: 4,
        quebra_nematoides: false,
        pragas_comuns: ['Cigarrinha-do-milho', 'Lagarta-do-cartucho']
    },
    feijao: {
        key: 'feijao',
        nome: 'Feijão',
        familia: 'leguminosa',
        papel: 'Comercial ciclo curto',
        ciclo_dias: 85,
        demanda_agua_mm: 360,
        tolerancia_seca: 3,
        tolerancia_calor: 2,
        fixa_nitrogenio_kg_ha: 45,
        aporte_palhada_t_ha: 2.0,
        profundidade_raiz_cm: 35,
        retorno_economico: 4,
        quebra_nematoides: false,
        pragas_comuns: ['Mosca-branca', 'Mofo-branco', 'Antracnose']
    },
    sorgo: {
        key: 'sorgo',
        nome: 'Sorgo Granífero',
        familia: 'graminea',
        papel: 'Comercial rústico anti-seca',
        ciclo_dias: 105,
        demanda_agua_mm: 380,
        tolerancia_seca: 5,
        tolerancia_calor: 5,
        fixa_nitrogenio_kg_ha: -25,
        aporte_palhada_t_ha: 7.5,
        profundidade_raiz_cm: 110,
        retorno_economico: 3,
        quebra_nematoides: true,
        pragas_comuns: ['Pulgão-do-sorgo']
    },
    mandioca: {
        key: 'mandioca',
        nome: 'Mandioca',
        familia: 'euforbiacea',
        papel: 'Comercial rústica / segurança alimentar',
        ciclo_dias: 300,
        demanda_agua_mm: 520,
        tolerancia_seca: 5,
        tolerancia_calor: 5,
        fixa_nitrogenio_kg_ha: -30,
        aporte_palhada_t_ha: 4.0,
        profundidade_raiz_cm: 90,
        retorno_economico: 4,
        quebra_nematoides: true,
        pragas_comuns: ['Mandarová', 'Ácaro-verde']
    },
    tomate: {
        key: 'tomate',
        nome: 'Tomate',
        familia: 'solanacea',
        papel: 'Hortaliça de alto valor',
        ciclo_dias: 110,
        demanda_agua_mm: 500,
        tolerancia_seca: 1,
        tolerancia_calor: 2,
        fixa_nitrogenio_kg_ha: -50,
        aporte_palhada_t_ha: 1.5,
        profundidade_raiz_cm: 40,
        retorno_economico: 5,
        quebra_nematoides: false,
        pragas_comuns: ['Traça-do-tomateiro', 'Mosca-branca', 'Requeima']
    },
    pasto_fraco: {
        key: 'pasto_fraco',
        nome: 'Pasto Fraco / Degradado',
        familia: 'graminea',
        papel: 'Área em reforma',
        ciclo_dias: 180,
        demanda_agua_mm: 400,
        tolerancia_seca: 3,
        tolerancia_calor: 4,
        fixa_nitrogenio_kg_ha: -20,
        aporte_palhada_t_ha: 2.0,
        profundidade_raiz_cm: 50,
        retorno_economico: 2,
        quebra_nematoides: false,
        pragas_comuns: ['Cigarrinha-das-pastagens', 'Compactação superficial']
    },
    braquiaria: {
        key: 'braquiaria',
        nome: 'Braquiária (Cobertura / Palhada)',
        familia: 'graminea',
        papel: 'Cobertura e descompactação',
        ciclo_dias: 90,
        demanda_agua_mm: 300,
        tolerancia_seca: 5,
        tolerancia_calor: 5,
        fixa_nitrogenio_kg_ha: 0,
        aporte_palhada_t_ha: 9.0,
        profundidade_raiz_cm: 160,
        retorno_economico: 2,
        quebra_nematoides: true,
        pragas_comuns: ['Baixo risco em rotação curta']
    },
    crotalaria: {
        key: 'crotalaria',
        nome: 'Crotalária (Adubo Verde)',
        familia: 'leguminosa',
        papel: 'Fixação de nitrogênio e controle de nematoides',
        ciclo_dias: 75,
        demanda_agua_mm: 280,
        tolerancia_seca: 4,
        tolerancia_calor: 5,
        fixa_nitrogenio_kg_ha: 110,
        aporte_palhada_t_ha: 5.5,
        profundidade_raiz_cm: 130,
        retorno_economico: 2,
        quebra_nematoides: true,
        pragas_comuns: ['Supressora de nematoides de solo']
    },
    girassol: {
        key: 'girassol',
        nome: 'Girassol',
        familia: 'asteracea',
        papel: 'Ciclagem de nutrientes e quebra de família',
        ciclo_dias: 100,
        demanda_agua_mm: 380,
        tolerancia_seca: 4,
        tolerancia_calor: 4,
        fixa_nitrogenio_kg_ha: -20,
        aporte_palhada_t_ha: 4.5,
        profundidade_raiz_cm: 140,
        retorno_economico: 3,
        quebra_nematoides: false,
        pragas_comuns: ['Mancha-de-alternária']
    },
    gergelim: {
        key: 'gergelim',
        nome: 'Gergelim',
        familia: 'pedaliacea',
        papel: 'Comercial muito tolerante à seca e calor',
        ciclo_dias: 95,
        demanda_agua_mm: 310,
        tolerancia_seca: 5,
        tolerancia_calor: 5,
        fixa_nitrogenio_kg_ha: -15,
        aporte_palhada_t_ha: 3.0,
        profundidade_raiz_cm: 100,
        retorno_economico: 4,
        quebra_nematoides: true,
        pragas_comuns: ['Baixa incidência de pragas no Cerrado']
    }
};

// Sequências validadas pela pesquisa agronômica do Cerrado (Embrapa / Plantio Direto)
const PLANOS_CANDIDATOS = [
    {
        id: 'soja_sorgo_crotalaria',
        titulo: 'Sorgo Granífero → Crotalária → Soja',
        etapas: ['sorgo', 'crotalaria', 'soja'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Cobertura)', '3ª Etapa (Próxima Safra)'],
        foco: 'Segura umidade em clima quente, produz muita palhada e limpa nematoides antes da soja.'
    },
    {
        id: 'milho_braquiaria_soja',
        titulo: 'Milho → Braquiária (Cobertura) → Soja',
        etapas: ['milho', 'braquiaria', 'soja'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Cobertura Viva)', '3ª Etapa (Próxima Safra)'],
        foco: 'Cria tapete espesso de palhada com raízes profundas que reduzem a evaporação do solo.'
    },
    {
        id: 'feijao_sorgo_mandioca',
        titulo: 'Feijão Curto → Sorgo Granífero → Braquiária',
        etapas: ['feijao', 'sorgo', 'braquiaria'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Sucessão)', '3ª Etapa (Proteção)'],
        foco: 'Entrada rápida de caixa com ciclo curto de feijão seguida de palhada rústica de sorgo e braquiária.'
    },
    {
        id: 'gergelim_braquiaria_feijao',
        titulo: 'Gergelim → Braquiária → Feijão',
        etapas: ['gergelim', 'braquiaria', 'feijao'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Cobertura)', '3ª Etapa (Próxima Safra)'],
        foco: 'Alternativa rentável para pouca chuva e calor forte, quebrando pragas de soja, milho e tomate.'
    },
    {
        id: 'crotalaria_mandioca_feijao',
        titulo: 'Crotalária (Adubo Verde) → Mandioca → Feijão',
        etapas: ['crotalaria', 'mandioca', 'feijao'],
        rotulos: ['1ª Etapa (Recuperação)', '2ª Etapa (Safra Principal)', '3ª Etapa (Sucessão)'],
        foco: 'Reconstrói terra cansada com nitrogênio natural antes de plantar cultura rústica de longa duração.'
    },
    {
        id: 'sorgo_feijao_girassol',
        titulo: 'Sorgo Granífero → Feijão → Girassol',
        etapas: ['sorgo', 'feijao', 'girassol'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Sucessão)', '3ª Etapa (Diversificação)'],
        foco: 'Alterna três famílias botânicas distintas, puxa água em camadas fundas e corta doenças de solo.'
    },
    {
        id: 'braquiaria_soja_milho',
        titulo: 'Braquiária (Palhada) → Soja → Milho',
        etapas: ['braquiaria', 'soja', 'milho'],
        rotulos: ['1ª Etapa (Proteção)', '2ª Etapa (Safra Principal)', '3ª Etapa (Safrinha)'],
        foco: 'Ideal para terra compactada ou com calor extremo: primeiro cobre e abre canais no solo, depois colhe alto.'
    },
    {
        id: 'crotalaria_milho_soja',
        titulo: 'Crotalária → Milho → Soja',
        etapas: ['crotalaria', 'milho', 'soja'],
        rotulos: ['1ª Etapa (Adubação Verde)', '2ª Etapa (Safra)', '3ª Etapa (Próxima Safra)'],
        foco: 'Injeta até 110 kg/ha de nitrogênio biológico que reduz gasto com adubo químico no milho seguinte.'
    },
    {
        id: 'girassol_crotalaria_feijao',
        titulo: 'Girassol → Crotalária → Feijão',
        etapas: ['girassol', 'crotalaria', 'feijao'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Adubo Verde)', '3ª Etapa (Comercial)'],
        foco: 'Excelente para quebrar ciclos severos de mosca-branca e pragas de hortaliças como tomate.'
    },
    {
        id: 'feijao_crotalaria_milho',
        titulo: 'Feijão → Crotalária → Milho',
        etapas: ['feijao', 'crotalaria', 'milho'],
        rotulos: ['1ª Etapa (Agora)', '2ª Etapa (Cobertura)', '3ª Etapa (Próxima Safra)'],
        foco: 'Equilibra retorno rápido no feijão com recuperação biológica antes da lavoura de milho.'
    }
];

// Canais reais de escoamento, liquidez regional e corredores logísticos por polo de Goiás
export const CANAIS_ESCOAMENTO_GOIAS = {
    rio_verde: {
        municipio_key: 'rio_verde',
        nome: 'Rio Verde',
        corredor_rodoviario: 'BR-060 / BR-452 (Polo Agroindustrial Sudoeste)',
        distancia_media_entrega_km: 28,
        compradores_principais: 'Cooperativas (COMIGO), esmagadoras, confinamentos e usinas de etanol de milho',
        canais_por_cultura: {
            soja: 'Cooperativas locais (COMIGO), tradings na BR-060 e esmagadoras de óleo/farelo.',
            milho: 'Usinas de etanol de milho, fábricas de ração avícola/suína e cooperativas locais.',
            feijao: 'Empacotadoras do Sudoeste Goiano e atacado regional via BR-060 rumo a Goiânia/DF.',
            sorgo: 'Confinamentos bovinos, granjas integradas de aves/suínos e fábricas de ração do polo.',
            mandioca: 'Feiras regionais, agroindústrias de farinha/polvilho e atacado do Sudoeste.',
            gergelim: 'Cerealistas exportadoras no corredor BR-060/BR-364 e processadoras de grãos.',
            girassol: 'Esmagadoras regionais de óleo vegetal, fábricas de ração e sementeiras.',
            tomate: 'Indústrias de polpa do eixo GO/DF e centrais de abastecimento via BR-060.'
        }
    },
    jatai: {
        municipio_key: 'jatai',
        nome: 'Jataí',
        corredor_rodoviario: 'BR-364 / BR-158 (Corredor Sudoeste–Ferrovia Norte-Sul)',
        distancia_media_entrega_km: 35,
        compradores_principais: 'Armazéns graneleiros, usinas de etanol de milho, confinamentos e tradings',
        canais_por_cultura: {
            soja: 'Armazéns graneleiros na BR-364, tradings e terminal multimodal Ferrovia Norte-Sul (Rio Verde/São Simão).',
            milho: 'Usinas de etanol de milho na região e fábricas de ração animal do Sudoeste.',
            feijao: 'Beneficiadoras de grãos de Jataí/Rio Verde e atacado interestadual pela BR-364.',
            sorgo: 'Confinamentos de gado de corte e indústrias de ração animal no eixo BR-364/BR-158.',
            mandioca: 'Agroindústrias locais de farinha e abastecimento direto ao varejo regional.',
            gergelim: 'Tradings exportadoras de grãos especiais e cerealistas do Sudoeste Goiano.',
            girassol: 'Unidades de extração de óleo e suplementação proteica para pecuária intensiva.',
            tomate: 'Atacado regional e CEASA-GO por carga fracionada via BR-060/BR-364.'
        }
    },
    cristalina: {
        municipio_key: 'cristalina',
        nome: 'Cristalina',
        corredor_rodoviario: 'BR-040 / BR-050 (Eixo Brasília–Sudeste)',
        distancia_media_entrega_km: 25,
        compradores_principais: 'Beneficiadoras de feijão/sementes, agroindústrias de processados e atacado do DF',
        canais_por_cultura: {
            soja: 'Cooperativas do Entorno/Cristalina, sementeiras certificadas e esmagadoras pela BR-040.',
            milho: 'Indústrias de alimentos, granjas do DF/Entorno e cooperativas locais (COACIL).',
            feijao: 'Beneficiadoras e empacotadoras de Cristalina/Unaí com entrega direta para DF e Sudeste.',
            sorgo: 'Pecuária leiteira do Entorno do DF e confinamentos ao longo da BR-040.',
            mandioca: 'Centrais de abastecimento do DF (CEASA-DF) e agroindústrias de minimamente processados.',
            gergelim: 'Cerealistas do Planalto Central com escoamento rápido pelo eixo BR-040/BR-050.',
            girassol: 'Extratoras de óleo do Entorno e mistura para silagem/ração leiteira regional.',
            tomate: 'Agroindústrias de extrato/molho e CEASA-DF a menos de 130 km pela BR-040.'
        }
    },
    itaguaru: {
        municipio_key: 'itaguaru',
        nome: 'Itaguaru',
        corredor_rodoviario: 'GO-070 / BR-153 (Vale do São Patrício–Goiânia)',
        distancia_media_entrega_km: 45,
        compradores_principais: 'CEASA-GO, compras públicas PAA/PNAE (merenda/CONAB), feiras, laticínios e farinheiras',
        canais_por_cultura: {
            soja: 'Cerealistas e armazéns do eixo Jaraguá/Anápolis/Inhumas pela GO-070 e BR-153.',
            milho: 'Laticínios e pecuária leiteira do Vale do São Patrício (silagem/ração) e avícolas locais.',
            feijao: 'CEASA-GO, compras públicas PAA/PNAE (merenda escolar/CONAB) e empacotadores de Itaberaí/Goiânia.',
            sorgo: 'Silagem e grão para propriedades leiteiras e pequenos confinamentos da região.',
            mandioca: 'Farinheiras artesanais, descascadoras locais, CEASA-GO e chamadas públicas PNAE/CONAB.',
            gergelim: 'Cooperativas da agricultura familiar e atacadistas de alimentos naturais em Goiânia/Anápolis.',
            girassol: 'Fábricas de ração do Vale do São Patrício e apicultura/óleos artesanais.',
            tomate: 'Box atacadistas na CEASA-GO pela GO-070 e redes de varejo da Grande Goiânia.'
        }
    },
    anapolis: {
        municipio_key: 'anapolis',
        nome: 'Anápolis',
        corredor_rodoviario: 'BR-153 / BR-060 / Ferrovia Norte-Sul (Porto Seco & DAIA)',
        distancia_media_entrega_km: 20,
        compradores_principais: 'Agroindústrias do DAIA, empacotadoras, Porto Seco Centro-Oeste e CEASA-GO',
        canais_por_cultura: {
            soja: 'Esmagadoras e terminal ferroviário do Porto Seco (DAIA) conectados à BR-153/BR-060.',
            milho: 'Agroindústrias de derivados de milho no DAIA, avícolas regionais e escoamento ferroviário.',
            feijao: 'Empacotadoras e distribuidoras atacadistas de Anápolis com escoamento direto para DF e Goiânia.',
            sorgo: 'Fábricas de ração animal no eixo Anápolis–Leopoldo de Bulhões e pecuária intensiva.',
            mandioca: 'Indústrias de alimentos/congelados em Anápolis–Goiânia e CEASA-GO.',
            gergelim: 'Indústrias alimentícias, panificação no DAIA e exportação conteinerizada via Porto Seco.',
            girassol: 'Processadoras de óleo/ingredientes alimentícios no polo industrial e fábricas de ração.',
            tomate: 'Agroindústrias processadoras do eixo Goiânia–Anápolis e abastecimento rápido pela BR-060.'
        }
    },
    goiania: {
        municipio_key: 'goiania',
        nome: 'Goiânia',
        corredor_rodoviario: 'BR-153 / BR-060 / GO-020 (CEASA-GO e Região Metropolitana)',
        distancia_media_entrega_km: 18,
        compradores_principais: 'CEASA-GO, redes de supermercados, panificação/congelados e programas PAA/PNAE',
        canais_por_cultura: {
            soja: 'Cerealistas e armazéns do cinturão metropolitano na BR-060/BR-153.',
            milho: 'Varejo de milho verde/pamonharias, fábricas de ração e atacado da Região Metropolitana.',
            feijao: 'CEASA-GO, redes supermercadistas da capital e entregas institucionais PAA/PNAE.',
            sorgo: 'Pecuária leiteira do cinturão verde metropolitano e indústrias de nutrição animal na BR-153.',
            mandioca: 'CEASA-GO, indústrias de mandioca congelada/à vácuo e merenda escolar (PNAE).',
            gergelim: 'Redes de panificação, lojas de produtos naturais e distribuidoras atacadistas na capital.',
            girassol: 'Processadoras alimentícias e extratoras regionais na Região Metropolitana.',
            tomate: 'Entrega direta no pavilhão da CEASA-GO (BR-153) e redes hortifrúti de Goiânia.'
        }
    }
};

let baselineCache = null;

function carregarBaseline() {
    if (baselineCache) return baselineCache;
    const raw = fs.readFileSync(BASELINE_PATH, 'utf-8');
    baselineCache = JSON.parse(raw);
    return baselineCache;
}

/**
 * Normaliza o nome da cultura informada pelo usuário ou LLM para uma chave do catálogo.
 */
export function normalizarCulturaKey(input) {
    const clean = String(input || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    if (clean.includes('soja')) return 'soja';
    if (clean.includes('milho') || clean.includes('safrinha')) return 'milho';
    if (clean.includes('feij')) return 'feijao';
    if (clean.includes('sorgo')) return 'sorgo';
    if (clean.includes('mandioca') || clean.includes('macaxeira') || clean.includes('aipim')) return 'mandioca';
    if (clean.includes('tomate')) return 'tomate';
    if (clean.includes('pasto') || clean.includes('braqui') || clean.includes('capim') || clean.includes('banana')) {
        return clean.includes('pasto') || clean.includes('capim') || clean.includes('banana') ? 'pasto_fraco' : 'braquiaria';
    }
    if (clean.includes('crotal')) return 'crotalaria';
    if (clean.includes('girassol')) return 'girassol';
    if (clean.includes('gergelim')) return 'gergelim';
    return 'soja';
}

/**
 * Normaliza o tipo de solo informado para as 4 classes do Cerrado.
 */
export function normalizarSoloKey(input, fallbackKey = 'medio_cerrado') {
    const clean = String(input || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    if (!clean) return SOLOS_CERRADO[fallbackKey] ? fallbackKey : 'medio_cerrado';
    if (clean.includes('argil') || clean.includes('vermelho') || clean.includes('boa')) return 'argiloso_fertil';
    if (clean.includes('aren') || clean.includes('leve') || clean.includes('seco')) return 'arenoso_seco';
    if (clean.includes('cansad') || clean.includes('degrad') || clean.includes('compact') || clean.includes('frac')) return 'degradado_compactado';
    if (clean.includes('mist') || clean.includes('medi') || clean.includes('cerrado')) return 'medio_cerrado';
    return SOLOS_CERRADO[clean] ? clean : (SOLOS_CERRADO[fallbackKey] ? fallbackKey : 'medio_cerrado');
}

/**
 * Normaliza a prioridade principal do produtor.
 */
export function normalizarPrioridade(input) {
    const clean = String(input || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    if (clean.includes('agua') || clean.includes('sec') || clean.includes('chuv')) return 'agua';
    if (clean.includes('solo') || clean.includes('terra') || clean.includes('adub') || clean.includes('palha')) return 'solo';
    if (clean.includes('prag') || clean.includes('doen') || clean.includes('cigar') || clean.includes('nemat')) return 'pragas';
    if (clean.includes('escoa') || clean.includes('vend') || clean.includes('fret') || clean.includes('mercad') || clean.includes('comerc')) return 'escoamento';
    if (clean.includes('rend') || clean.includes('dinheir') || clean.includes('lucr') || clean.includes('caix')) return 'renda';
    return 'agua';
}

function classificarUmidadeRaiz(gwetroot) {
    const pct = Math.round((gwetroot || 0) * 100);
    if (pct >= 60) {
        return { pct, nivel: 'Boa', classe: 'ok', resumo: 'Boa reserva de umidade na zona da raiz.' };
    }
    if (pct >= 45) {
        return { pct, nivel: 'Atenção', classe: 'alerta', resumo: 'Reserva moderada: evapora rápido se o solo ficar descoberto.' };
    }
    return { pct, nivel: 'Seca na Raiz', classe: 'critico', resumo: 'Baixa reserva na raiz: priorize espécies rústicas e cobertura morta.' };
}

function classificarCalor(diasCalor30d, tempMaxMedia) {
    if (diasCalor30d >= 15 || tempMaxMedia >= 34) {
        return {
            nivel: 'Alto',
            resumo: `${diasCalor30d} dias acima de 34°C nos últimos 30 dias (média ${tempMaxMedia}°C).`
        };
    }
    return {
        nivel: 'Moderado',
        resumo: `${diasCalor30d} dias acima de 34°C nos últimos 30 dias (média ${tempMaxMedia}°C).`
    };
}

/**
 * Lista os municípios de Goiás com leitura NASA POWER, previsão 14d e pulso regional.
 */
export function listarMunicipiosGoias() {
    const baseline = carregarBaseline();
    return Object.values(baseline.municipios).map((m) => {
        const umidade = classificarUmidadeRaiz(m.gwetroot_atual);
        const calor = classificarCalor(m.dias_calor_extremo_30d, m.temp_max_media_30d);
        const canal = CANAIS_ESCOAMENTO_GOIAS[m.municipio_key] || CANAIS_ESCOAMENTO_GOIAS.rio_verde;
        return {
            ...m,
            caixa_agua_solo_pct: umidade.pct,
            status_umidade: umidade.nivel,
            classe_umidade: umidade.classe,
            resumo_umidade: umidade.resumo,
            status_calor: calor.nivel,
            resumo_calor: calor.resumo,
            corredor_logistico: canal.corredor_rodoviario,
            compradores_principais: canal.compradores_principais,
            pulso_regional: obterPulsoRegional(m.municipio_key)
        };
    });
}

function calcularJanelaPlantio(nasa, culturaEtapa1) {
    const rootPct = Math.round(nasa.gwetroot_atual * 100);
    const balanco = nasa.balanco_hidrico_14d_mm;

    if (nasa.dias_chuva_forte_14d >= 2 && rootPct >= 55) {
        return 'Espere passar o pico de chuva forte dos próximos dias para não compactar na semeadura.';
    }
    if (balanco >= 30 && rootPct >= 42) {
        return `Janela favorável nos próximos 14 dias (+${balanco} mm de saldo hídrico sobre a evaporação), desde que plante sobre palhada.`;
    }
    if (culturaEtapa1.tolerancia_seca >= 4) {
        return `Umidade da raiz em ${rootPct}% exige cuidado: entre logo após uma chuva firme de pelo menos 20 mm.`;
    }
    return `Atenção: com umidade da raiz em ${rootPct}% e calor recente forte, segure o plantio até firmar chuva contínua ou prefira a opção rústica #1.`;
}

function avaliarMonocultura(anterior, nasa, solo, pulso) {
    const rootPct = Math.round(nasa.gwetroot_atual * 100);
    let risco = 55;
    if (solo.key === 'degradado_compactado' || solo.key === 'arenoso_seco') risco += 15;
    if (rootPct < 50) risco += 12;
    if (nasa.dias_calor_extremo_30d >= 15 && anterior.tolerancia_calor <= 3) risco += 10;
    risco = Math.min(96, risco);

    const perdaAguaEstimada = solo.key === 'arenoso_seco' || anterior.aporte_palhada_t_ha < 3.5 ? '-22%' : '-12%';
    const riscoEscoamento = `Colher ${anterior.nome} junto com toda a região concentra a saída no mesmo pico, disputa caminhão e pressiona o frete e o preço.`;

    return {
        cultura: anterior.nome,
        score_resiliencia: Math.max(12, 100 - risco),
        nivel_risco: risco >= 75 ? 'Risco Alto' : 'Risco Moderado-Alto',
        perda_agua_estimada: perdaAguaEstimada,
        pragas_em_risco: anterior.pragas_comuns.slice(0, 2),
        risco_escoamento: riscoEscoamento,
        motivos: [
            `Mantém as mesmas raízes na mesma profundidade, favorecendo ${anterior.pragas_comuns.slice(0, 2).join(' e ')}.`,
            `Com ${nasa.dias_calor_extremo_30d} dias de calor forte e raiz em ${rootPct}%, solo sem alternância perde até ${perdaAguaEstimada.replace('-', '')} de umidade útil.`,
            pulso.alerta_fitossanitario,
            riscoEscoamento
        ]
    };
}

function calcularEscoamentoPlano(plano, { nasa, pulso }) {
    const etapas = plano.etapas.map((k) => CULTURAS_CERRADO[k]);
    const e1 = etapas[0];
    const culturaFoco = etapas.find((c) => c.retorno_economico >= 3) || e1;
    const canal = CANAIS_ESCOAMENTO_GOIAS[nasa.municipio_key] || CANAIS_ESCOAMENTO_GOIAS.rio_verde;
    const topRegional = String((pulso?.culturas_em_alta || ['Soja'])[0] || 'Soja');
    const topRegionalNorm = topRegional.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const focoNomeBaseNorm = culturaFoco.nome.split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const foraSaturacaoTop1 = !topRegionalNorm.includes(focoNomeBaseNorm) && !topRegionalNorm.includes(culturaFoco.key);

    let indice = 72;
    indice += canal.distancia_media_entrega_km <= 30 ? 6 : 3;
    if (e1.ciclo_dias <= 110) indice += 8;
    if (nasa.gwettop_atual < 0.65) indice += 4;
    if (foraSaturacaoTop1) indice += 5;

    const indice_facilidade = Math.max(62, Math.min(96, Math.round(indice)));
    const umidSupPct = Math.round((nasa.gwettop_atual || 0) * 100);

    return {
        indice_facilidade,
        nivel_liquidez: indice_facilidade >= 82 ? 'Alta Liquidez no Polo' : 'Boa Saída Regional',
        cultura_comercial_foco: culturaFoco.nome,
        corredor_logistico: canal.corredor_rodoviario,
        distancia_media_km: canal.distancia_media_entrega_km,
        compradores_polo: canal.compradores_principais,
        canal_recomendado: canal.canais_por_cultura[culturaFoco.key] || canal.compradores_principais,
        condicao_estrada_colheita:
            culturaFoco.ciclo_dias <= 110
                ? `Ciclo de ~${culturaFoco.ciclo_dias} dias permite colher fora do pico de chuva pesada e do apagão de caminhões.`
                : `Planeje embarque pela ${canal.corredor_rodoviario} monitorando a umidade superficial (${umidSupPct}%).`,
        alerta_saturacao_frete: `Evita concentrar toda a venda na mesma semana das lavouras de ${topRegional} da região.`
    };
}

function pontuarPlano(plano, contexto) {
    const { anterior, nasa, solo, prioridade, pulso } = contexto;
    const [e1, e2, e3] = plano.etapas.map((k) => CULTURAS_CERRADO[k]);
    const escoamento = calcularEscoamentoPlano(plano, { nasa, pulso });

    const quebraImediata = e1.familia !== anterior.familia;
    const quebraInterna = e1.familia !== e2.familia && e2.familia !== e3.familia;
    const palhadaTotal = Math.round((e1.aporte_palhada_t_ha + e2.aporte_palhada_t_ha + e3.aporte_palhada_t_ha) * 10) / 10;
    const balancoN = e1.fixa_nitrogenio_kg_ha + e2.fixa_nitrogenio_kg_ha + e3.fixa_nitrogenio_kg_ha;
    const raizMax = Math.max(e1.profundidade_raiz_cm, e2.profundidade_raiz_cm, e3.profundidade_raiz_cm);
    const temQuebraNematoides = [e1, e2, e3].some((e) => e.quebra_nematoides);
    const retornoMedio = (e1.retorno_economico + e2.retorno_economico + e3.retorno_economico) / 3;

    let score = 28;

    // 1. Regra fundamental da rotação: não repetir família botânica da cultura anterior
    score += quebraImediata ? 16 : -26;
    score += quebraInterna ? 6 : -6;
    if (e1.key === anterior.key) score -= 22;

    // 2. Cruzamento real com NASA POWER (umidade na raiz e ondas de calor) + tipo de solo
    const estresseHidrico = nasa.gwetroot_atual < 0.5 || solo.fator_agua < 0.8;
    if (estresseHidrico) {
        score += (e1.tolerancia_seca - 3) * 4;
        if (nasa.dias_calor_extremo_30d >= 15) {
            score += (e1.tolerancia_calor - 3) * 2;
        }
    } else {
        score += (e1.tolerancia_seca - 2) * 1.5;
    }

    // 3. Benefício de cobertura e solo
    score += Math.min(9, palhadaTotal * 0.5);
    score += balancoN >= 60 ? 6 : balancoN > 0 ? 3 : -2;
    if (solo.key === 'degradado_compactado' && raizMax >= 120) score += 4;

    // 4. Peso explícito da prioridade escolhida pelo produtor
    if (prioridade === 'agua') {
        score += e1.tolerancia_seca * 2.5 + Math.min(6, palhadaTotal * 0.35) - (e1.demanda_agua_mm > 500 ? 6 : 0);
    } else if (prioridade === 'solo') {
        score += (balancoN > 0 ? Math.min(8, balancoN / 15) : -3) + Math.min(7, palhadaTotal * 0.4) + (raizMax >= 120 ? 4 : 0);
    } else if (prioridade === 'renda' || prioridade === 'escoamento') {
        score += retornoMedio * 3 + (e1.retorno_economico >= 4 ? 5 : -2) + Math.round((escoamento.indice_facilidade - 75) * 0.25);
    } else if (prioridade === 'pragas') {
        score += (quebraImediata ? 8 : -8) + (quebraInterna ? 6 : 0) + (temQuebraNematoides ? 6 : 0);
    }

    const scoreFinal = Math.max(25, Math.min(97, Math.round(score)));
    const economiaAguaPct = Math.min(
        38,
        Math.max(8, Math.round(palhadaTotal * 1.4 + (e1.tolerancia_seca * 2) - (solo.fator_agua < 0.75 ? 0 : 3)))
    );

    const motivos = [];
    if (quebraImediata) {
        motivos.push(`Quebra imediata de ciclo: sai de ${anterior.familia} (${anterior.nome}) para ${e1.familia} (${e1.nome}).`);
    } else {
        motivos.push(`Requer atenção extra no controle de pragas por manter família próxima na entrada.`);
    }
    motivos.push(
        `Produz ${palhadaTotal} t/ha de palhada somada com raízes até ${raizMax} cm, conservando cerca de +${economiaAguaPct}% de água no solo.`
    );
    if (balancoN > 0) {
        motivos.push(`Saldo natural estimado de +${balancoN} kg/ha de nitrogênio fixado para reduzir adubação química.`);
    } else if (temQuebraNematoides) {
        motivos.push(`Ajuda a reduzir nematoides e pressões regionais citadas em ${nasa.nome} (${pulso.culturas_em_alta.slice(0, 2).join(', ')}).`);
    } else {
        motivos.push(plano.foco);
    }

    return {
        id: plano.id,
        titulo: plano.titulo,
        score_resiliencia: scoreFinal,
        economia_agua_pct: economiaAguaPct,
        balanco_nitrogenio_kg_ha: balancoN,
        palhada_t_ha: palhadaTotal,
        profundidade_raiz_max_cm: raizMax,
        quebra_ciclo_imediata: quebraImediata,
        janela_plantio: calcularJanelaPlantio(nasa, e1),
        escoamento,
        etapas_detalhadas: plano.etapas.map((k, idx) => ({
            ordem: idx + 1,
            momento: plano.rotulos[idx],
            cultura: CULTURAS_CERRADO[k].nome,
            familia: CULTURAS_CERRADO[k].familia,
            papel: CULTURAS_CERRADO[k].papel,
            ciclo_dias: CULTURAS_CERRADO[k].ciclo_dias
        })),
        por_que_funciona: motivos
    };
}

/**
 * Motor principal de decisão: cruza NASA POWER + Open-Meteo 14d + Solo + Cultura Anterior + Prioridade.
 */
export async function avaliarRotacaoNasa({
    cidade = 'Rio Verde',
    cultura_anterior = 'soja',
    tipo_solo = '',
    prioridade = 'agua'
} = {}) {
    const baseline = carregarBaseline();
    const municipioKey = normalizarMunicipioKey(cidade);
    const nasa = baseline.municipios[municipioKey] || baseline.municipios.rio_verde;
    const anteriorKey = normalizarCulturaKey(cultura_anterior);
    const anterior = CULTURAS_CERRADO[anteriorKey] || CULTURAS_CERRADO.soja;
    const soloKey = normalizarSoloKey(tipo_solo, nasa.solo_key_padrao);
    const solo = SOLOS_CERRADO[soloKey] || SOLOS_CERRADO.medio_cerrado;
    const prioKey = normalizarPrioridade(prioridade);
    const pulso = obterPulsoRegional(nasa.municipio_key);
    const canal = CANAIS_ESCOAMENTO_GOIAS[nasa.municipio_key] || CANAIS_ESCOAMENTO_GOIAS.rio_verde;

    const umidade = classificarUmidadeRaiz(nasa.gwetroot_atual);
    const calor = classificarCalor(nasa.dias_calor_extremo_30d, nasa.temp_max_media_30d);

    const avaliados = PLANOS_CANDIDATOS
        .map((plano) => pontuarPlano(plano, { anterior, nasa, solo, prioridade: prioKey, pulso }))
        .sort((a, b) =>
            (b.score_resiliencia - a.score_resiliencia) ||
            (Number(b.quebra_ciclo_imediata) - Number(a.quebra_ciclo_imediata)) ||
            (b.economia_agua_pct - a.economia_agua_pct)
        );

    const selos = ['#1 Recomendado', '#2 Alternativa Forte', '#3 Opção Conservadora'];
    const ranking = avaliados.slice(0, 3).map((item, idx) => ({
        posicao: idx + 1,
        selo: selos[idx],
        ...item
    }));

    return {
        ok: true,
        contexto: {
            municipio_key: nasa.municipio_key,
            municipio: `${nasa.nome} - ${nasa.uf}`,
            microrregiao: nasa.microrregiao,
            lat: nasa.lat,
            lon: nasa.lon,
            cultura_anterior: anterior.nome,
            familia_anterior: anterior.familia,
            solo: solo.nome,
            solo_key: solo.key,
            solo_resumo: solo.resumo,
            prioridade: prioKey,
            corredor_logistico: canal.corredor_rodoviario,
            compradores_principais: canal.compradores_principais
        },
        leitura_nasa: {
            data_referencia: nasa.data_referencia_nasa,
            caixa_agua_raiz_pct: umidade.pct,
            umidade_superficie_pct: Math.round(nasa.gwettop_atual * 100),
            status_umidade: umidade.nivel,
            resumo_umidade: umidade.resumo,
            chuva_30d_mm: nasa.chuva_30d_mm,
            temp_max_media_30d: nasa.temp_max_media_30d,
            dias_calor_extremo_30d: nasa.dias_calor_extremo_30d,
            status_calor: calor.nivel,
            resumo_calor: calor.resumo,
            chuva_prevista_14d_mm: nasa.chuva_prevista_14d_mm,
            et0_previsto_14d_mm: nasa.et0_previsto_14d_mm,
            balanco_hidrico_14d_mm: nasa.balanco_hidrico_14d_mm
        },
        pulso_regional: pulso,
        risco_monocultura: avaliarMonocultura(anterior, nasa, solo, pulso),
        ranking
    };
}

export const CONVITE_FORMA_PROFISSIONAL = 'Quer saber da *forma profissional* (com todos os números técnicos de solo, chuva e satélite)? É opcional — se quiser, é só me falar!';

/**
 * Formata a recomendação de plantio e venda em linguagem simples e natural do campo,
 * deixando os dados técnicos completos como escolha secundária opcional do produtor.
 */
export function formatarRotacaoNaturalWhatsApp(r) {
    if (!r?.ok || !r.ranking?.length) {
        return 'Não consegui puxar os dados daqui agora. Me fala de qual cidade você tá falando e o que colheu por último!';
    }
    const top1 = r.ranking[0];
    const top2 = r.ranking[1];
    const n = r.leitura_nasa;
    const c = r.contexto;
    const cidadeNome = String(c.municipio || '').split(' - ')[0].trim() || c.municipio;
    const primeiraPlanta = top1.etapas?.[0]?.nome || top1.titulo.split('→')[0]?.trim() || top1.titulo;

    const chuvaMm = Math.round(Number(n.chuva_prevista_14d_mm || 0));
    const resumoChuva = chuvaMm >= 60
        ? `vem chuva boa nos próximos 14 dias (cerca de ${chuvaMm} mm)`
        : chuvaMm >= 25
            ? `tem uma chuva razoável prevista pros próximos 14 dias (uns ${chuvaMm} mm)`
            : `a chuva vai ser bem curta nos próximos 14 dias (só uns ${chuvaMm} mm)`;

    const riscoBaixo = /baixo/i.test(r.risco_monocultura?.nivel_risco || '');
    const motivoBruto = String(r.risco_monocultura?.motivos?.[0] || 'puxa praga e doença da safra anterior').replace(/\.$/, '');
    const motivoFalado = motivoBruto.charAt(0).toLowerCase() + motivoBruto.slice(1);
    const abertura = riscoBaixo
        ? `Aqui em *${cidadeNome}*, a terra tá com uns *${n.caixa_agua_raiz_pct}%* de umidade na raiz e ${resumoChuva}. Até dá pra segurar, mas alternar ainda protege mais o chão.`
        : `Em *${cidadeNome}*, repetir *${c.cultura_anterior}* direto agora não compensa muito: ${motivoFalado}. A umidade na raiz tá em *${n.caixa_agua_raiz_pct}%* e ${resumoChuva}.`;

    const focoLimpo = top1.foco ? ` ${top1.foco}` : '';
    const dicaPlantio = `O melhor caminho agora é jogar *${primeiraPlanta}* primeiro (sequência: *${top1.titulo}*).${focoLimpo}`.trim();

    const escoamento = top1.escoamento?.canal_recomendado
        ? `Pra vender na região, o caminho mais fácil perto de ${cidadeNome} é por aqui: ${top1.escoamento.canal_recomendado}`
        : '';

    const segundaOpcao = top2
        ? `Se preferir outra saída que também vai bem aí: *${top2.titulo}*.`
        : '';

    return [
        abertura,
        dicaPlantio,
        escoamento,
        segundaOpcao,
        CONVITE_FORMA_PROFISSIONAL
    ].filter(Boolean).join('\n\n');
}

/**
 * Formata a resposta resumida do plano de rotação para uso direto no WhatsApp.
 */
export function formatarRotacaoWhatsApp(r) {
    if (!r?.ok || !r.ranking?.length) {
        return 'Não consegui montar o plano de rotação agora. Me diga sua cidade e o que colheu por último.';
    }
    const top1 = r.ranking[0];
    const top2 = r.ranking[1];
    const n = r.leitura_nasa;
    const c = r.contexto;

    const sinalN = top1.balanco_nitrogenio_kg_ha >= 0 ? `+${top1.balanco_nitrogenio_kg_ha}` : `${top1.balanco_nitrogenio_kg_ha}`;

    return [
        `*PLANO DE ROTAÇÃO — ${c.municipio}* (Base NASA ${n.data_referencia})`,
        `• *Caixa d'água na raiz:* ${n.caixa_agua_raiz_pct}% (${n.status_umidade}) | Chuva 30d: ${n.chuva_30d_mm} mm | Prev 14d: ${n.chuva_prevista_14d_mm} mm`,
        `• *Se repetir ${c.cultura_anterior} agora:* ${r.risco_monocultura.nivel_risco} (${r.risco_monocultura.motivos[0]})`,
        ``,
        `*#1 Recomendado (${top1.score_resiliencia}/100):* ${top1.titulo}`,
        `• Economia de água estimada: +${top1.economia_agua_pct}% | Palhada: ${top1.palhada_t_ha} t/ha | Nitrogênio: ${sinalN} kg/ha`,
        `• Quando entrar: ${top1.janela_plantio}`,
        top1.escoamento
            ? `• *Escoamento (${top1.escoamento.cultura_comercial_foco} · ~${top1.escoamento.distancia_media_km} km):* ${top1.escoamento.canal_recomendado}`
            : '',
        top2 ? `\n*#2 Alternativa (${top2.score_resiliencia}/100):* ${top2.titulo}` : ''
    ].filter(Boolean).join('\n');
}
