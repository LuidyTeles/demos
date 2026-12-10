import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerRota } from '../ferramentas/assets/js/core/rota.js';

test('lê tela e parâmetro do hash', () => {
  assert.deepEqual(lerRota('#pedido/48213'), { tela: 'pedido', parametro: '48213' });
  assert.deepEqual(lerRota(''), { tela: '', parametro: undefined });
});

test('hash malformado não quebra', () => {
  assert.deepEqual(lerRota('#pedido/%E0'), { tela: 'painel', parametro: undefined });
});
