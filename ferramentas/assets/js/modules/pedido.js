import { calcularMargemPedido } from '../core/margem.js';
import { brl, pct, taxa, dataBR } from '../core/formatar.js';
import { esc, icone, STATUS } from './ui.js';

export function render(el, ctx, id) {
  const p = ctx.pedidos.find(x => x.id === id);
  if (!p) {
    el.innerHTML = `
      <a class="voltar" href="#pedidos">${icone('voltar')} Pedidos</a>
      <div class="cartao vazio">Pedido ${esc(id)} não encontrado.</div>`;
    return;
  }

  const m = calcularMargemPedido(p, ctx.produtosPorSku);
  const linha = (rotulo, valor, menos = true) =>
    `<div><dt>${rotulo}</dt><dd class="num">${menos && valor > 0 ? '− ' : ''}${brl(valor)}</dd></div>`;

  const observacao = {
    cancelado: 'Pedido cancelado: não entra no faturamento nem na margem.',
    devolvido: 'Pedido devolvido: fica fora do faturamento do período.',
  }[p.status];

  el.innerHTML = `
    <a class="voltar" href="#pedidos">${icone('voltar')} Pedidos</a>
    <div>
      <h1>Pedido ${esc(p.id)}</h1>
      <p class="pedido-cabecalho">
        <span>${esc(p.canal)}</span><span>${dataBR(p.data)}</span>
        <span class="status status--${p.status}">${STATUS[p.status]}</span>
      </p>
    </div>

    ${observacao ? `<p class="aviso aviso--alerta">${icone('info')}<span>${observacao}</span></p>` : ''}

    <div class="duas-colunas">
      <section class="cartao">
        <h2>Itens</h2>
        <div class="tabela-rolagem">
          <table class="tabela">
            <thead><tr><th>Produto</th><th class="num">Qtd</th><th class="num">Preço</th><th class="num">Custo un.</th></tr></thead>
            <tbody>
              ${p.itens.map(i => {
                const prod = ctx.produtosPorSku.get(i.sku);
                return `
                  <tr>
                    <td>${esc(prod?.nome ?? i.sku)}<br><span class="mudo" style="font-size:13px">${esc(i.sku)}</span></td>
                    <td class="num">${i.qtd}</td>
                    <td class="num">${brl(i.preco)}</td>
                    <td class="num">${prod?.custo == null ? '<span class="mudo">sem custo</span>' : brl(prod.custo)}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="cartao">
        <h2>Margem de contribuição</h2>
        ${m.semCusto ? `
          <dl class="composicao">${linha('Receita', m.receita, false)}</dl>
          <p class="aviso aviso--alerta" style="margin-top:12px">${icone('info')}<span>Sem custo cadastrado. Margem não calculada.</span></p>
        ` : `
          <dl class="composicao">
            ${linha('Receita', m.receita, false)}
            ${linha(`Tarifa do canal (${taxa(p.tarifaPct)}${p.tarifaFixa ? ` + ${brl(p.tarifaFixa)}` : ''})`, m.tarifa)}
            ${linha('Frete', m.frete)}
            ${linha(`Imposto (${taxa(p.impostoPct)})`, m.imposto)}
            ${linha('Custo dos produtos', m.custo)}
            <div><dt>Margem</dt><dd class="num ${m.margem < 0 ? 'negativo' : ''}">${brl(m.margem)} · ${pct(m.margemPct)}</dd></div>
          </dl>
        `}
      </section>
    </div>
  `;
}
