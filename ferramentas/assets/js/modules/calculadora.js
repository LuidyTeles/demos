import { precoSugerido } from '../core/precificacao.js';
import { calcularMargemPedido } from '../core/margem.js';
import { brl, pct, lerNumero } from '../core/formatar.js';
import { esc, icone } from './ui.js';

const fmt = n => String(n).replace('.', ',');
let valores = null;

export function render(el, ctx) {
  const primeiro = ctx.canais[0];
  valores ??= {
    custo: '40,00', frete: '0', canal: primeiro.canal,
    tarifaPct: fmt(primeiro.tarifaPct), tarifaFixa: fmt(primeiro.tarifaFixa),
    impostoPct: '8', margemPct: '20', precoTeste: '',
  };

  const campo = (nome, rotulo, extra = '') => `
    <label class="campo">${rotulo}
      <input name="${nome}" inputmode="decimal" autocomplete="off" value="${esc(valores[nome])}" ${extra}>
    </label>`;

  el.innerHTML = `
    <h1>Calculadora de preço</h1>
    <p class="subtitulo">Quanto cobrar em cada canal para sobrar a margem que você quer.</p>

    <div class="duas-colunas">
      <form class="cartao calc-campos" id="calc" novalidate>
        ${campo('custo', 'Custo do produto (R$)')}
        ${campo('frete', 'Frete pago por você (R$)')}
        <label class="campo campo--largo">Canal
          <select name="canal">
            ${ctx.canais.map(c => `<option${c.canal === valores.canal ? ' selected' : ''}>${esc(c.canal)}</option>`).join('')}
          </select>
        </label>
        ${campo('tarifaPct', 'Tarifa do canal (%)')}
        ${campo('tarifaFixa', 'Tarifa fixa (R$)')}
        ${campo('impostoPct', 'Imposto sobre a venda (%)')}
        ${campo('margemPct', 'Margem desejada (%)')}
      </form>

      <section class="cartao" aria-live="polite">
        <h2>Preço sugerido</h2>
        <div id="saida"></div>
      </section>
    </div>
  `;

  const form = el.querySelector('#calc');

  form.addEventListener('change', e => {
    if (e.target.name !== 'canal') return;
    const c = ctx.canais.find(x => x.canal === e.target.value);
    form.tarifaPct.value = fmt(c.tarifaPct);
    form.tarifaFixa.value = fmt(c.tarifaFixa);
    atualizar();
  });
  form.addEventListener('input', atualizar);
  form.addEventListener('submit', e => e.preventDefault());

  function atualizar() {
    for (const [k, v] of new FormData(form)) valores[k] = v;
    desenharSaida(el.querySelector('#saida'), form);
  }
  atualizar();
}

function desenharSaida(alvo, form) {
  const n = {};
  let invalido = false;
  for (const nome of ['custo', 'frete', 'tarifaPct', 'tarifaFixa', 'impostoPct', 'margemPct']) {
    n[nome] = lerNumero(valores[nome]);
    const ruim = Number.isNaN(n[nome]) || n[nome] < 0;
    form[nome].setAttribute('aria-invalid', ruim);
    invalido ||= ruim;
  }

  if (invalido) {
    alvo.innerHTML = `<p class="erro">Preencha os campos marcados com números (ex.: 40,00 ou 16,5).</p>`;
    return;
  }

  const preco = precoSugerido(n);
  if (preco == null) {
    alvo.innerHTML = `<p class="aviso aviso--alerta">${icone('info')}<span>Com esses percentuais o preço não fecha. A soma de tarifa, imposto e margem precisa ficar abaixo de 100%.</span></p>`;
    return;
  }

  const tarifa = preco * n.tarifaPct / 100 + n.tarifaFixa;
  const imposto = preco * n.impostoPct / 100;

  alvo.innerHTML = `
    <p class="preco-sugerido">${brl(preco)}</p>
    <dl class="composicao">
      <div><dt>Tarifa do canal</dt><dd class="num">− ${brl(tarifa)}</dd></div>
      <div><dt>Imposto</dt><dd class="num">− ${brl(imposto)}</dd></div>
      <div><dt>Frete</dt><dd class="num">− ${brl(n.frete)}</dd></div>
      <div><dt>Custo</dt><dd class="num">− ${brl(n.custo)}</dd></div>
      <div><dt>Sobra</dt><dd class="num">${brl(preco - tarifa - imposto - n.frete - n.custo)} · ${pct(n.margemPct)}</dd></div>
    </dl>

    <hr class="separador">
    <label class="campo">Ou confira um preço que você já usa (R$)
      <input id="preco-teste" inputmode="decimal" autocomplete="off" value="${esc(valores.precoTeste)}" placeholder="Ex.: 79,90">
    </label>
    <p id="margem-teste" style="margin-top:8px"></p>
  `;

  const teste = alvo.querySelector('#preco-teste');
  const mostrarTeste = () => {
    valores.precoTeste = teste.value;
    const p = lerNumero(teste.value);
    const saida = alvo.querySelector('#margem-teste');
    if (teste.value.trim() === '') { saida.textContent = ''; return; }
    if (Number.isNaN(p) || p <= 0) { saida.innerHTML = '<span class="erro">Informe um preço válido.</span>'; return; }
    const m = calcularMargemPedido(
      { itens: [{ sku: 'x', qtd: 1, preco: p }], frete: n.frete, tarifaPct: n.tarifaPct, tarifaFixa: n.tarifaFixa, impostoPct: n.impostoPct },
      new Map([['x', { custo: n.custo }]]),
    );
    saida.innerHTML = `A esse preço sobram <strong class="${m.margem < 0 ? 'negativo' : ''}">${brl(m.margem)}</strong> (${pct(m.margemPct)}).`;
  };
  teste.addEventListener('input', mostrarTeste);
  mostrarTeste();
}
