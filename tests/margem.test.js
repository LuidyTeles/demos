import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularMargemPedido } from '../ferramentas/assets/js/core/margem.js';

const pedido = {
  id: '1', data: '2026-10-01', canal: 'Marketplace A', status: 'pago',
  itens: [{ sku: 'X', qtd: 2, preco: 100 }],
  frete: 15, tarifaPct: 16, tarifaFixa: 6, impostoPct: 8,
};

test('decompõe a margem do pedido', () => {
  const produtos = new Map([['X', { sku: 'X', custo: 40 }]]);
  const r = calcularMargemPedido(pedido, produtos);
  assert.equal(r.receita, 200);
  assert.equal(r.tarifa, 38);
  assert.equal(r.frete, 15);
  assert.equal(r.imposto, 16);
  assert.equal(r.custo, 80);
  assert.equal(r.margem, 51);
  assert.equal(r.margemPct, 25.5);
});

test('produto sem custo não gera margem', () => {
  const produtos = new Map([['X', { sku: 'X', custo: null }]]);
  assert.deepEqual(calcularMargemPedido(pedido, produtos), { semCusto: true, receita: 200 });
});

test('sku desconhecido é tratado como sem custo', () => {
  assert.deepEqual(calcularMargemPedido(pedido, new Map()), { semCusto: true, receita: 200 });
});
