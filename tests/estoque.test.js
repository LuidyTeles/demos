import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baixaFull } from '../ferramentas/assets/js/core/estoque.js';

const produtos = [{ sku: 'A', nome: 'Vaso', custo: 10, estoqueFull: 5 }];

test('baixa o saldo sem alterar a entrada', () => {
  const novo = baixaFull(produtos, 'A', 3);
  assert.equal(novo[0].estoqueFull, 2);
  assert.equal(produtos[0].estoqueFull, 5);
});

test('erros', () => {
  assert.throws(() => baixaFull(produtos, 'A', 6), /Quantidade maior que o saldo no Full/);
  assert.throws(() => baixaFull(produtos, 'A', 0), /Informe uma quantidade maior que zero/);
  assert.throws(() => baixaFull(produtos, 'A', 1.5), /Informe uma quantidade maior que zero/);
  assert.throws(() => baixaFull(produtos, 'Z', 1), /SKU não encontrado/);
});
