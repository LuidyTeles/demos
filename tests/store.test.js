import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarStore } from '../ferramentas/assets/js/core/store.js';

const CHAVE = 'casa-ameixa:estoque:v1';
const padrao = [{ sku: 'A', estoqueFull: 5 }];

function memoria(inicial = {}) {
  const dados = { ...inicial };
  return {
    getItem: k => (k in dados ? dados[k] : null),
    setItem: (k, v) => { dados[k] = String(v); },
    removeItem: k => { delete dados[k]; },
    dados,
  };
}

test('sem nada salvo devolve o padrão', () => {
  assert.deepEqual(criarStore(memoria(), padrao).ler(), padrao);
});

test('salva e lê', () => {
  const s = criarStore(memoria(), padrao);
  s.salvar([{ sku: 'A', estoqueFull: 2 }]);
  assert.deepEqual(s.ler(), [{ sku: 'A', estoqueFull: 2 }]);
});

test('JSON quebrado ou que não é lista volta ao padrão', () => {
  assert.deepEqual(criarStore(memoria({ [CHAVE]: '{quebrado' }), padrao).ler(), padrao);
  assert.deepEqual(criarStore(memoria({ [CHAVE]: '{"a":1}' }), padrao).ler(), padrao);
});

test('storage bloqueado não quebra', () => {
  const travado = {
    getItem() { throw new Error('bloqueado'); },
    setItem() { throw new Error('bloqueado'); },
    removeItem() { throw new Error('bloqueado'); },
  };
  const s = criarStore(travado, padrao);
  assert.deepEqual(s.ler(), padrao);
  assert.doesNotThrow(() => s.salvar(padrao));
  assert.deepEqual(s.restaurar(), padrao);
  assert.deepEqual(criarStore(undefined, padrao).ler(), padrao);
});

test('restaurar apaga o salvo', () => {
  const m = memoria();
  const s = criarStore(m, padrao);
  s.salvar([]);
  assert.deepEqual(s.restaurar(), padrao);
  assert.equal(m.dados[CHAVE], undefined);
});

test('linhas inválidas ou SKU que não existe mais voltam ao padrão', () => {
  for (const salvo of ['[null]', '[1]', '[{"sku":"A","estoqueFull":"x"}]']) {
    assert.deepEqual(criarStore(memoria({ [CHAVE]: salvo }), padrao).ler(), padrao, salvo);
  }
});

test('mescla o saldo salvo com os dados atuais pelo SKU', () => {
  const atual = [{ sku: 'A', nome: 'Vaso novo', estoqueFull: 5 }, { sku: 'B', nome: 'Cesto', estoqueFull: 7 }];
  const salvo = JSON.stringify([{ sku: 'A', nome: 'Vaso velho', estoqueFull: 2 }, { sku: 'Z', nome: 'Sumiu', estoqueFull: 1 }]);
  assert.deepEqual(criarStore(memoria({ [CHAVE]: salvo }), atual).ler(), [
    { sku: 'A', nome: 'Vaso novo', estoqueFull: 2 },
    { sku: 'B', nome: 'Cesto', estoqueFull: 7 },
  ]);
});
