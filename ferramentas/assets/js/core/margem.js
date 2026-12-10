// Margem de contribuição de um pedido:
// receita - tarifa do canal - frete - imposto - custo dos produtos
export function calcularMargemPedido(pedido, produtosPorSku) {
  const receita = pedido.itens.reduce((s, i) => s + i.qtd * i.preco, 0);

  let custo = 0;
  for (const item of pedido.itens) {
    const produto = produtosPorSku.get(item.sku);
    if (!produto || produto.custo == null) return { semCusto: true, receita };
    custo += item.qtd * produto.custo;
  }

  const tarifa = (receita * pedido.tarifaPct) / 100 + pedido.tarifaFixa;
  const imposto = (receita * pedido.impostoPct) / 100;
  const margem = receita - tarifa - pedido.frete - imposto - custo;
  const margemPct = receita > 0 ? (margem / receita) * 100 : 0;

  return { receita, tarifa, frete: pedido.frete, imposto, custo, margem, margemPct };
}
