import { calcularMargemPedido } from './margem.js';

// Números do painel para um período e, opcionalmente, um canal.
// Só pedidos pagos contam em faturamento e margem. Pedidos sem custo
// cadastrado entram no faturamento, mas ficam fora da margem.
export function resumir(pedidos, produtosPorSku, { de, ate, canal = 'todos' }) {
  const noFiltro = pedidos.filter(
    p => p.data >= de && p.data <= ate && (canal === 'todos' || p.canal === canal),
  );

  const canais = new Map();
  let faturamento = 0, margem = 0, receitaComCusto = 0;
  let pedidosValidos = 0, cancelados = 0, devolvidos = 0, semCusto = 0;

  for (const p of noFiltro) {
    if (p.status === 'cancelado') { cancelados++; continue; }
    if (p.status === 'devolvido') { devolvidos++; continue; }
    if (p.status !== 'pago') continue;

    const c = canais.get(p.canal) ?? { canal: p.canal, faturamento: 0, pedidos: 0, margem: 0, receitaComCusto: 0 };
    const m = calcularMargemPedido(p, produtosPorSku);

    pedidosValidos++;
    faturamento += m.receita;
    c.pedidos++;
    c.faturamento += m.receita;

    if (m.semCusto) {
      semCusto++;
    } else {
      margem += m.margem;
      receitaComCusto += m.receita;
      c.margem += m.margem;
      c.receitaComCusto += m.receita;
    }
    canais.set(p.canal, c);
  }

  const porCanal = [...canais.values()]
    .map(c => ({
      canal: c.canal,
      faturamento: c.faturamento,
      pedidos: c.pedidos,
      margemPct: c.receitaComCusto > 0 ? (c.margem / c.receitaComCusto) * 100 : null,
    }))
    .sort((a, b) => b.faturamento - a.faturamento);

  return {
    faturamento,
    // null quando não há base para calcular: a tela mostra "—" em vez de R$ 0,00
    margem: receitaComCusto > 0 ? margem : null,
    margemPct: receitaComCusto > 0 ? (margem / receitaComCusto) * 100 : null,
    pedidosValidos,
    cancelados,
    devolvidos,
    ticketMedio: pedidosValidos > 0 ? faturamento / pedidosValidos : null,
    porCanal,
    semCusto,
    vazio: pedidosValidos + cancelados + devolvidos === 0,
  };
}
