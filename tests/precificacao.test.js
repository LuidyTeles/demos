import { test } from 'node:test';
import assert from 'node:assert/strict';
import { precoSugerido } from '../ferramentas/assets/js/core/precificacao.js';

const base = { custo: 40, frete: 0, tarifaPct: 16, tarifaFixa: 6, impostoPct: 8, margemPct: 20 };

test('preço pelo divisor', () => {
  assert.ok(Math.abs(precoSugerido(base) - 82.142857) < 1e-6);
});

test('percentuais que somam 100 ou mais não fecham', () => {
  assert.equal(precoSugerido({ ...base, tarifaPct: 50, impostoPct: 30, margemPct: 20 }), null);
});

test('valores inválidos', () => {
  assert.equal(precoSugerido({ ...base, custo: -1 }), null);
  assert.equal(precoSugerido({ ...base, frete: NaN }), null);
  assert.equal(precoSugerido({ ...base, margemPct: undefined }), null);
});
