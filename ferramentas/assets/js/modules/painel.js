import { resumir } from '../core/resumo.js';
import { brl, pct } from '../core/formatar.js';
import { esc, icone } from './ui.js';

let filtro = null;

const plural = (n, palavra) => `${n} ${palavra}${n === 1 ? '' : 's'}`;

export function render(el, ctx) {
  filtro ??= { ...ctx.periodo, canal: 'todos' };

  el.innerHTML = `
    <h1>Visão geral</h1>
    <p class="subtitulo">Vendas e margem de contribuição por canal.</p>

    <p class="aviso">${icone('info')}
      <span>Demo com dados inventados. O sistema real integra 5 canais de venda, 1 ERP e 2 APIs de nota fiscal.</span>
    </p>

    <form class="filtros" id="filtros">
      <label class="campo">De
        <input type="date" name="de" value="${filtro.de}" min="${ctx.periodo.de}" max="${ctx.periodo.ate}">
      </label>
      <label class="campo">Até
        <input type="date" name="ate" value="${filtro.ate}" min="${ctx.periodo.de}" max="${ctx.periodo.ate}">
      </label>
      <label class="campo">Canal
        <select name="canal">
          <option value="todos">Todos os canais</option>
          ${ctx.canais.map(c => `<option${c.canal === filtro.canal ? ' selected' : ''}>${esc(c.canal)}</option>`).join('')}
        </select>
      </label>
    </form>

    <div id="resultado"></div>
  `;

  const form = el.querySelector('#filtros');
  form.addEventListener('change', () => {
    const dados = new FormData(form);
    filtro = { de: dados.get('de') || ctx.periodo.de, ate: dados.get('ate') || ctx.periodo.ate, canal: dados.get('canal') };
    desenharResultado(el.querySelector('#resultado'), ctx);
  });

  desenharResultado(el.querySelector('#resultado'), ctx);
}

function desenharResultado(alvo, ctx) {
  if (filtro.de > filtro.ate) {
    alvo.innerHTML = `<p class="erro">A data inicial está depois da data final.</p>`;
    return;
  }

  const r = resumir(ctx.pedidos, ctx.produtosPorSku, filtro);
  if (r.vazio) {
    alvo.innerHTML = `<div class="cartao vazio">Nenhum pedido neste período.</div>`;
    return;
  }

  const maior = Math.max(...r.porCanal.map(c => c.faturamento), 1);

  alvo.innerHTML = `
    <dl class="numeros">
      <div class="numero"><dt>Faturamento</dt><dd>${brl(r.faturamento)}</dd><p>pedidos pagos</p></div>
      <div class="numero"><dt>Margem de contribuição</dt>
        <dd>${r.margem == null ? '—' : brl(r.margem)}</dd>
        <p>${r.margem == null ? 'sem pedido pago com custo' : `${pct(r.margemPct)} sobre ${r.semCusto ? 'vendas com custo' : 'as vendas'}`}</p></div>
      <div class="numero"><dt>Pedidos pagos</dt><dd>${r.pedidosValidos}</dd><p>${plural(r.cancelados, 'cancelado')}${r.devolvidos ? ` · ${plural(r.devolvidos, 'devolvido')}` : ''}</p></div>
      <div class="numero"><dt>Ticket médio</dt><dd>${r.ticketMedio == null ? '—' : brl(r.ticketMedio)}</dd><p>por pedido pago</p></div>
    </dl>

    ${r.semCusto > 0 ? `
      <p class="aviso aviso--alerta">${icone('info')}
        <span>${r.semCusto} pedido${r.semCusto === 1 ? '' : 's'} com produto sem custo cadastrado ficaram fora da margem.
        <a href="#full">Ver produtos</a></span>
      </p>` : ''}

    <section class="cartao">
      <h2>Por canal</h2>
      <div class="tabela-rolagem">
        <table class="tabela">
          <thead><tr><th>Canal</th><th class="num">Pedidos</th><th class="num">Faturamento</th><th class="num">Margem</th></tr></thead>
          <tbody>
            ${r.porCanal.map(c => `
              <tr>
                <td>${esc(c.canal)}
                  <span class="participacao" aria-hidden="true"><span style="width:${(c.faturamento / maior) * 100}%"></span></span>
                </td>
                <td class="num">${c.pedidos}</td>
                <td class="num">${brl(c.faturamento)}</td>
                <td class="num">${c.margemPct == null ? '<span class="mudo">sem custo</span>' : pct(c.margemPct)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}
