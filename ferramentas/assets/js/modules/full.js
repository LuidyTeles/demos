import { baixaFull } from '../core/estoque.js';
import { esc, icone } from './ui.js';

const SALDO_BAIXO = 5;
const historico = [];

export function render(el, ctx) {
  let produtos = ctx.store.ler();

  el.innerHTML = `
    <h1>Baixa de envio Full</h1>
    <p class="subtitulo">Registre as unidades que saíram do estoque do Full. O saldo fica salvo neste navegador.</p>

    <form class="cartao baixa-form" id="baixa" novalidate>
      <label class="campo">Produto
        <select name="sku" id="sku"></select>
      </label>
      <label class="campo">Quantidade
        <input name="qtd" inputmode="numeric" autocomplete="off" value="1">
      </label>
      <button class="botao" type="submit">Registrar baixa</button>
      <p class="retorno" id="retorno" role="status" style="flex-basis:100%"></p>
    </form>

    <section class="cartao">
      <div class="cabecalho-secao">
        <h2>Saldo no Full</h2>
        <button class="botao botao--secundario" type="button" id="restaurar">${icone('restaurar')} Restaurar dados de exemplo</button>
      </div>
      <div class="tabela-rolagem" id="tabela"></div>
    </section>

    <section class="cartao" id="secao-historico" hidden>
      <h2>Baixas desta visita</h2>
      <ol class="historico" id="historico"></ol>
    </section>
  `;

  const form = el.querySelector('#baixa');
  const retorno = el.querySelector('#retorno');

  function desenhar(skuSelecionado = form.sku.value) {
    form.sku.innerHTML = produtos.map(p =>
      `<option value="${esc(p.sku)}"${p.sku === skuSelecionado ? ' selected' : ''}>${esc(p.sku)} · ${esc(p.nome)} (${p.estoqueFull} un.)</option>`).join('');

    el.querySelector('#tabela').innerHTML = `
      <table class="tabela">
        <thead><tr><th>SKU</th><th>Produto</th><th class="num">Saldo</th></tr></thead>
        <tbody>
          ${produtos.map(p => `
            <tr>
              <td class="sku">${esc(p.sku)}</td>
              <td>${esc(p.nome)}${p.custo == null ? ' <span class="mudo">· sem custo cadastrado</span>' : ''}</td>
              <td class="num ${p.estoqueFull < SALDO_BAIXO ? 'saldo-baixo' : ''}">${p.estoqueFull}${p.estoqueFull < SALDO_BAIXO ? ' · baixo' : ''}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;

    el.querySelector('#secao-historico').hidden = historico.length === 0;
    el.querySelector('#historico').innerHTML = historico.map(h => `<li>${esc(h)}</li>`).join('');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const sku = form.sku.value;
    const texto = form.qtd.value.trim();
    const qtd = /^\d+$/.test(texto) ? Number(texto) : NaN;

    try {
      produtos = baixaFull(produtos, sku, qtd);
    } catch (erro) {
      form.qtd.setAttribute('aria-invalid', 'true');
      retorno.innerHTML = `<span class="erro">${esc(erro.message)}.</span>`;
      return;
    }

    ctx.store.salvar(produtos);
    const p = produtos.find(x => x.sku === sku);
    const msg = `${qtd} un. de ${p.nome}. Saldo agora: ${p.estoqueFull}.`;
    historico.unshift(msg);
    form.qtd.setAttribute('aria-invalid', 'false');
    retorno.textContent = `Baixa registrada: ${msg}`;
    desenhar(sku);
  });

  el.querySelector('#restaurar').addEventListener('click', () => {
    produtos = ctx.store.restaurar();
    historico.length = 0;
    retorno.textContent = 'Saldos voltaram aos dados de exemplo.';
    desenhar();
  });

  desenhar();
}
