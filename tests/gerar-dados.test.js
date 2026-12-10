import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gerarDados } from '../scripts/gerar-dados.js';

test('gera sempre os mesmos dados para a mesma semente', () => {
  assert.equal(JSON.stringify(gerarDados(2026)), JSON.stringify(gerarDados(2026)));
});

test('quantidades e canais', () => {
  const { produtos, pedidos } = gerarDados(2026);
  assert.equal(pedidos.length, 150);
  assert.equal(produtos.length, 24);
  assert.equal(new Set(pedidos.map(p => p.canal)).size, 5);
});

test('todo item aponta para um produto e toda data está no período', () => {
  const { produtos, pedidos } = gerarDados(2026);
  const skus = new Set(produtos.map(p => p.sku));
  for (const p of pedidos) {
    assert.ok(p.data >= '2026-09-01' && p.data <= '2026-11-30', p.data);
    for (const i of p.itens) assert.ok(skus.has(i.sku), i.sku);
  }
});

test('tem todos os status e produto sem custo', () => {
  const { produtos, pedidos } = gerarDados(2026);
  for (const s of ['pago', 'cancelado', 'devolvido']) {
    assert.ok(pedidos.some(p => p.status === s), s);
  }
  assert.ok(produtos.some(p => p.custo === null));
});
