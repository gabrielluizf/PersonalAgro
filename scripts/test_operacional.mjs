import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { addDaysStr, diffDias, hojeStr, parseQuando, parseISODate } from '../src/services/datas.js';
import { createJsonStore } from '../src/services/opsStore.js';
import { parseNumeroBR, parseRegistroCampo, salvarRegistroCampo, listarRegistros, resumirRegistros, formatarResumo, registrosParaCSV } from '../src/services/field.js';
import { calcularSafra, relacaoTroca, compararCustoAplicacao, criarConta, listarContas, baixarConta, contasParaDigest } from '../src/services/finance.js';
import { criarLembrete, listarLembretes, cancelarLembrete, lembretesParaDigest, aplicarDigestLembretes } from '../src/services/reminders.js';
import { formatarJanela } from '../src/services/janela.js';
import { buildCropMessages } from '../src/services/ai.js';

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'zeagro-ops-'));
const store = (name) => createJsonStore(path.join(tmpRoot, name));
const AGORA = new Date(2026, 8, 11, 10, 0, 0);

// datas
assert.equal(hojeStr(AGORA), '2026-09-11');
assert.equal(addDaysStr('2026-09-11', 2), '2026-09-13');
assert.equal(diffDias('2026-09-12', '2026-09-11'), 1);
assert.equal(parseISODate('2026-02-30'), null);
assert.deepEqual(parseQuando('me lembra amanhã 6h', AGORA), { data: '2026-09-12', hora: '06:00', iso: '2026-09-12T06:00:00', original: 'me lembra amanhã 6h' });
assert.equal(parseQuando('sexta 9h', AGORA).data, '2026-09-11');
assert.equal(parseQuando('dia 10', AGORA).data, '2026-10-10');
assert.equal(parseQuando('12/09', AGORA).data, '2026-09-12');
assert.equal(parseQuando('em 3 dias', AGORA).data, '2026-09-14');
assert.equal(parseQuando('bla bla bla', AGORA), null);

// field
assert.equal(parseNumeroBR('R$ 1.200,50'), 1200.5);
const r1 = parseRegistroCampo('registra: abasteci 40 litros de diesel no trator', AGORA);
assert.equal(r1.tipo, 'abastecimento');
assert.equal(r1.dados.litros, 40);
const r2 = parseRegistroCampo('troquei o óleo do trator, gastei R$ 180', AGORA);
assert.equal(r2.tipo, 'manutencao');
assert.equal(r2.dados.custo, 180);
const r3 = parseRegistroCampo('apliquei neem no tomate, dose 5ml por litro', AGORA);
assert.equal(r3.tipo, 'aplicacao');
assert.match(r3.dados.dose || '', /5ml/i);
const fstore = store('field.json');
assert.ok(salvarRegistroCampo(fstore, '559900000001', 'abasteci 40 litros de diesel no trator', { hoje: AGORA }).ok);
assert.ok(salvarRegistroCampo(fstore, '559900000001', 'troquei filtro, R$ 50', { hoje: AGORA }).ok);
const lista = listarRegistros(fstore, '559900000001', 7, AGORA);
assert.equal(lista.length, 2);
const resumo = resumirRegistros(lista, 7);
assert.equal(resumo.total, 2);
assert.equal(resumo.litros_totais, 40);
assert.equal(resumo.custos_totais, 50);
assert.match(formatarResumo(resumo), /Caderno/);
assert.match(registrosParaCSV(lista), /^data;tipo;resumo;detalhes/);

// finance
const safra = calcularSafra({ area_ha: 2, produtividade_por_ha: 60, unidade: 'sc', preco_por_unidade: 120, custos: [2000, 1500], frete_total: 300 });
assert.equal(safra.ok, true);
assert.equal(safra.producao_total, 120);
assert.equal(safra.receita_total, 14400);
assert.equal(safra.custo_total, 3800);
assert.equal(safra.margem_total, 10600);
assert.equal(safra.margem_pct, 73.6);
assert.equal(safra.preco_equilibrio, 31.67);
assert.equal(calcularSafra({ area_ha: 2, produtividade_por_ha: 60, preco_por_unidade: 120 }).sem_custo, true);
const troca = relacaoTroca(120, 3600, 'sc', 't');
assert.equal(troca.razao, 30);
const comp = compararCustoAplicacao(10, [
    { nome: 'A', preco_embalagem: 100, tamanho_embalagem: 5, dose_por_ha: 1 },
    { nome: 'B', preco_embalagem: 180, tamanho_embalagem: 20, dose_por_ha: 2 }
]);
assert.equal(comp.opcoes[0].nome, 'B');
assert.equal(comp.opcoes[0].custo_por_ha, 18);
assert.equal(compararCustoAplicacao(10, [{ nome: 'X', preco_embalagem: 10, tamanho_embalagem: 1 }]).ok, false);

const astore = store('accounts.json');
assert.ok(criarConta(astore, { numero: '559900000002', descricao: 'luz', valor: 'R$ 180', vencimento: '2026-09-11', tipo: 'pagar' }).ok);
assert.ok(criarConta(astore, { numero: '559900000002', descricao: 'diesel', valor: 500, vencimento: '2026-09-10', tipo: 'pagar' }).ok);
const contas = listarContas(astore, { numero: '559900000002', hoje: '2026-09-11' });
assert.equal(contas.length, 2);
assert.ok(contas.some((c) => c.situacao === 'vencida'));
assert.ok(baixarConta(astore, '559900000002', contas[0].id, 'paga').ok);
assert.equal(contasParaDigest(astore, '559900000002', '2026-09-11', 7).length, 1);

// reminders
const lstore = store('reminders.json');
const l1 = criarLembrete(lstore, { numero: '559900000003', texto: 'vacinar o gado', quando: 'amanhã 6h', agora: AGORA });
assert.equal(l1.ok, true);
assert.equal(l1.lembrete.proxima_data, '2026-09-12');
const l2 = criarLembrete(lstore, { numero: '559900000003', texto: 'sal mineral', quando: '2026-09-10', recorrencia: 'diaria', agora: AGORA });
assert.equal(listarLembretes(lstore, { numero: '559900000003' }).length, 2);
const vencidos = lembretesParaDigest(lstore, '559900000003', '2026-09-11');
assert.equal(vencidos.length, 1);
assert.equal(aplicarDigestLembretes(lstore, vencidos, '2026-09-11'), 1);
assert.equal(lstore.list((x) => x.id === l2.lembrete.id)[0].proxima_data, '2026-09-11');
assert.ok(cancelarLembrete(lstore, '559900000003', l1.lembrete.id).ok);

// ops store
const gstore = store('generic.json');
const g1 = gstore.add({ numero: '559900000004', x: 1 });
assert.ok(gstore.update(g1.id, { x: 2 }).x === 2);
assert.equal(gstore.removeByUser('559900000004'), 1);

// prompts incluem as novas regras
const msgs = buildCropMessages('GERAL', [], 'low_ticket', 'indefinido', 'indefinido', false, {});
assert.match(msgs[0].content, /DINHEIRO COM RESPONSABILIDADE/);
assert.match(msgs[0].content, /NÍVEL DE CONFIANÇA/);
assert.match(msgs[0].content, /DADOS OPERACIONAIS/);

// janela formatada sem rede
const jf = formatarJanela({ ok: true, cidade: 'Itaguaru (GO)', operacao: 'pulverizar', melhores: [{ dia: 'amanhã', condicao: 'Predomínio de sol', minima: '18°C', maxima: '31°C', chanceDeChuvaMaxima: '10%', motivos: ['tempo seco'] }], alertas: [] });
assert.match(jf, /Melhor janela para pulverizar/);

console.log('✅ Testes offline OK (datas, caderno, safra, contas, lembretes, prompts).');

if (process.env.LIVE_TEST === '1') {
    const { getWeatherAndRainRisk } = await import('../src/services/weather.js');
    const { consultarPrecoCeasa } = await import('../src/services/market.js');
    const { searchProduto } = await import('../src/services/shopping.js');
    const clima = await getWeatherAndRainRisk('Itaguaru');
    assert.ok((clima.previsaoDias || []).length >= 3, 'clima sem 7 dias');
    const ceasa = await consultarPrecoCeasa('tomate');
    assert.ok(typeof ceasa.encontrado === 'boolean', 'CEASA sem resposta válida');
    const prods = await searchProduto('oleo de neem');
    assert.ok(Array.isArray(prods) && prods.length > 0, 'busca de produto vazia');
    console.log(`✅ Testes live OK (clima ${clima.previsaoDias.length}d, CEASA ${ceasa.encontrado ? 'com' : 'sem'} tomate hoje, ${prods.length} produto(s)).`);
}
