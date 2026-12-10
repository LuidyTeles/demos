// Registra o envio de unidades para o Full e devolve uma nova lista.
export function baixaFull(produtos, sku, qtd) {
  if (!Number.isInteger(qtd) || qtd <= 0) throw new Error('Informe uma quantidade maior que zero');

  const alvo = produtos.find(p => p.sku === sku);
  if (!alvo) throw new Error('SKU não encontrado');
  if (qtd > alvo.estoqueFull) throw new Error('Quantidade maior que o saldo no Full');

  return produtos.map(p => (p.sku === sku ? { ...p, estoqueFull: p.estoqueFull - qtd } : p));
}
