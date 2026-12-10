const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const decimal1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const brl = n => moeda.format(n);
export const pct = n => `${decimal1.format(n)}%`;

// Para alíquotas e tarifas: "14%" ou "4,5%", sem casa decimal sobrando.
const decimalLivre = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export const taxa = n => `${decimalLivre.format(n)}%`;

export function dataBR(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

// Aceita "1.234,56", "16,5", "16.5" ou "40". Vazio ou texto vira NaN.
// Com vírgula, o ponto é separador de milhar; sem vírgula, é decimal.
export function lerNumero(texto) {
  const bruto = String(texto ?? '').trim();
  const limpo = bruto.includes(',') ? bruto.replace(/\./g, '').replace(',', '.') : bruto;
  if (limpo === '' || !/^-?\d+(\.\d+)?$/.test(limpo)) return NaN;
  return Number(limpo);
}
