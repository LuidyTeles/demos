import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumir } from '../ferramentas/assets/js/core/resumo.js';

const produtos = new Map([
  ['A', { sku: 'A', custo: 40 }],
  ['B', { sku: 'B', custo: null }],
]);
const base = { frete: 15, tarifaPct: 16, tarifaFixa: 6, impostoPct: 8 };
const pedidos = [
  { ...base, id: '1', data: '2026-10-01', canal: 'Marketplace A', status: 'pago', itens: [{ sku: 'A', qtd: 2, preco: 100 }] },
  { ...base, id: '2', data: '2026-10-02', canal: 'Marketplace A', status: 'cancelado', itens: [{ sku: 'A', qtd: 1, preco: 100 }] },
  { ...base, id: '3', data: '2026-10-03', canal: 'Loja própria', status: 'pago', itens: [{ sku: 'B', qtd: 1, preco: 80 }] },
];
const periodo = { de: '2026-10-01', ate: '2026-10-31' };

test('cancelados e sem custo ficam fora da margem', () => {
  const r = resumir(pedidos, produtos, periodo);
  assert.equal(r.pedidosValidos, 2);
  assert.equal(r.cancelados, 1);
  assert.equal(r.semCusto, 1);
  assert.equal(r.faturamento, 280);
  assert.equal(r.margem, 51);
  assert.equal(r.ticketMedio, 140);
  assert.equal(r.vazio, false);
});

test('período sem pedidos não gera NaN', () => {
  const r = resumir(pedidos, produtos, { de: '2026-12-01', ate: '2026-12-31' });
  assert.equal(r.vazio, true);
  assert.equal(r.ticketMedio, null);
  for (const [k, v] of Object.entries(r)) {
    if (typeof v === 'number') assert.ok(!Number.isNaN(v), k);
  }
});

test('filtro por canal', () => {
  const r = resumir(pedidos, produtos, { ...periodo, canal: 'Loja própria' });
  assert.equal(r.pedidosValidos, 1);
  assert.deepEqual(r.porCanal.map(c => c.canal), ['Loja própria']);
});

test('margem% do canal só conta pedidos com custo', () => {
  const r = resumir(pedidos, produtos, periodo);
  const a = r.porCanal.find(c => c.canal === 'Marketplace A');
  assert.equal(a.margemPct, 25.5);
  const loja = r.porCanal.find(c => c.canal === 'Loja própria');
  assert.equal(loja.margemPct, null);
});

test('sem nenhum pedido com custo a margem fica nula, não zero', () => {
  const r = resumir([pedidos[2]], produtos, periodo);
  assert.equal(r.margem, null);
  assert.equal(r.margemPct, null);
});

test('só cancelados: ticket nulo', () => {
  const r = resumir([pedidos[1]], produtos, periodo);
  assert.equal(r.vazio, false);
  assert.equal(r.ticketMedio, null);
});

test('devolvidos são contados e um período só com devolução não é vazio', () => {
  const devolvido = { ...pedidos[0], id: '9', status: 'devolvido' };
  const r = resumir([devolvido], produtos, periodo);
  assert.equal(r.devolvidos, 1);
  assert.equal(r.vazio, false);
  assert.equal(r.faturamento, 0);
});
