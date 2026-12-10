// Preço que cobre custo, frete e tarifa fixa e ainda deixa a margem desejada.
// Os percentuais (tarifa, imposto, margem) incidem sobre o próprio preço,
// por isso o cálculo é por divisor e não por markup.
const valido = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;

export function precoSugerido({ custo, frete, tarifaPct, tarifaFixa, impostoPct, margemPct }) {
  const campos = [custo, frete, tarifaPct, tarifaFixa, impostoPct, margemPct];
  if (!campos.every(valido)) return null;

  const divisor = 1 - (tarifaPct + impostoPct + margemPct) / 100;
  if (divisor <= 0) return null;

  return (custo + frete + tarifaFixa) / divisor;
}
