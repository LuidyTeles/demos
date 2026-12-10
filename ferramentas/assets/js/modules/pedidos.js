import { calcularMargemPedido } from '../core/margem.js';
import { brl, pct, dataBR } from '../core/formatar.js';
import { esc, STATUS } from './ui.js';

let filtro = { busca: '', canal: 'todos', status: 'todos' };

export function render(el, ctx) {
  el.innerHTML = `
    <h1>Pedidos</h1>
    <p class="subtitulo">Abra um pedido para ver de onde sai a margem.</p>

    <form class="filtros" id="filtros-pedidos" role="search">
      <label class="campo">Número
        <input type="search" name="busca" inputmode="numeric" placeholder="Ex.: 48213" value="${esc(filtro.busca)}">
      </label>
      <label class="campo">Canal
        <select name="canal">
          <option value="todos">Todos</option>
          ${ctx.canais.map(c => `<option${c.canal === filtro.canal ? ' selected' : ''}>${esc(c.canal)}</option>`).join('')}
        </select>
      </label>
      <label class="campo">Situação
        <select name="status">
          <option value="todos">Todas</option>
          ${Object.entries(STATUS).map(([v, t]) => `<option value="${v}"${v === filtro.status ? ' selected' : ''}>${t}</option>`).join('')}
        </select>
      </label>
    </form>

    <section class="cartao" id="lista"></section>
  `;

  const form = el.querySelector('#filtros-pedidos');
  const atualizar = () => {
    const d = new FormData(form);
    filtro = { busca: String(d.get('busca')).trim(), canal: d.get('canal'), status: d.get('status') };
    desenharLista(el.querySelector('#lista'), ctx);
  };
  form.addEventListener('input', atualizar);
  form.addEventListener('submit', e => e.preventDefault());
  desenharLista(el.querySelector('#lista'), ctx);
}

function desenharLista(alvo, ctx) {
  const lista = ctx.pedidos.filter(p =>
    (!filtro.busca || p.id.includes(filtro.busca)) &&
    (filtro.canal === 'todos' || p.canal === filtro.canal) &&
    (filtro.status === 'todos' || p.status === filtro.status));

  if (lista.length === 0) {
    alvo.innerHTML = `<p class="vazio">Nenhum pedido encontrado.</p>`;
    return;
  }

  alvo.innerHTML = `
    <p class="mudo" style="font-size:13px;margin-bottom:8px">${lista.length} pedido${lista.length === 1 ? '' : 's'}</p>
    <div class="tabela-rolagem">
      <table class="tabela">
        <thead><tr><th>Pedido</th><th>Data</th><th>Canal</th><th>Situação</th><th class="num">Valor</th><th class="num">Margem</th></tr></thead>
        <tbody>
          ${lista.map(p => {
            const m = calcularMargemPedido(p, ctx.produtosPorSku);
            const margem = p.status !== 'pago' ? '<span class="mudo">—</span>'
              : m.semCusto ? '<span class="mudo">sem custo</span>'
              : `<span class="${m.margem < 0 ? 'negativo' : ''}">${pct(m.margemPct)}</span>`;
            return `
              <tr>
                <td><a href="#pedido/${esc(p.id)}">${esc(p.id)}</a></td>
                <td>${dataBR(p.data)}</td>
                <td>${esc(p.canal)}</td>
                <td><span class="status status--${p.status}">${STATUS[p.status]}</span></td>
                <td class="num">${brl(m.receita)}</td>
                <td class="num">${margem}</td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}
