import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brl, pct, dataBR, lerNumero } from '../ferramentas/assets/js/core/formatar.js';

const semNbsp = s => s.replace(/ /g, ' ');

test('moeda brasileira', () => {
  assert.equal(semNbsp(brl(1234.5)), 'R$ 1.234,50');
  assert.equal(semNbsp(brl(-12)), '-R$ 12,00');
});

test('percentual com uma casa', () => {
  assert.equal(pct(24.5), '24,5%');
  assert.equal(pct(10), '10,0%');
});

test('data dd/mm/aaaa', () => {
  assert.equal(dataBR('2026-11-03'), '03/11/2026');
});

test('lê número digitado com vírgula', () => {
  assert.equal(lerNumero('1.234,56'), 1234.56);
  assert.equal(lerNumero('16,5'), 16.5);
  assert.equal(lerNumero('40'), 40);
  assert.equal(lerNumero('16.5'), 16.5);
  assert.ok(Number.isNaN(lerNumero('')));
  assert.ok(Number.isNaN(lerNumero('abc')));
});

test('taxa sem casa decimal sobrando', async () => {
  const { taxa } = await import('../ferramentas/assets/js/core/formatar.js');
  assert.equal(taxa(14), '14%');
  assert.equal(taxa(4.5), '4,5%');
});
