import { criarStore } from './core/store.js';
import { lerRota } from './core/rota.js';
import * as painel from './modules/painel.js';
import * as pedidos from './modules/pedidos.js';
import * as pedido from './modules/pedido.js';
import * as calculadora from './modules/calculadora.js';
import * as full from './modules/full.js';

const telas = { painel, pedidos, pedido, calculadora, full };
const menuAtivo = { pedido: 'pedidos' };
const titulos = { painel: 'Visão geral', pedidos: 'Pedidos', pedido: 'Pedido', calculadora: 'Calculadora', full: 'Baixa Full' };

async function carregar(nome) {
  const resposta = await fetch(`./data/${nome}.json`);
  if (!resposta.ok) throw new Error(`Falha ao carregar ${nome}.json`);
  return resposta.json();
}

function canaisDosPedidos(lista) {
  const canais = new Map();
  for (const p of lista) {
    const c = canais.get(p.canal) ?? { canal: p.canal, tarifaPct: p.tarifaPct, tarifaFixa: p.tarifaFixa, pedidos: 0 };
    c.pedidos++;
    canais.set(p.canal, c);
  }
  // o canal com mais pedidos vem primeiro (e é o padrão da calculadora)
  return [...canais.values()].sort((a, b) => b.pedidos - a.pedidos);
}

async function iniciar() {
  const conteudo = document.getElementById('conteudo');

  let produtosBase, listaPedidos;
  try {
    [produtosBase, listaPedidos] = await Promise.all([carregar('produtos'), carregar('pedidos')]);
  } catch {
    conteudo.innerHTML = '<div class="cartao vazio">Não consegui carregar os dados da demo. Recarregue a página.</div>';
    return;
  }

  const datas = listaPedidos.map(p => p.data).sort();
  const ctx = {
    pedidos: listaPedidos,
    produtosPorSku: new Map(produtosBase.map(p => [p.sku, p])),
    canais: canaisDosPedidos(listaPedidos),
    periodo: { de: datas[0], ate: datas[datas.length - 1] },
    store: criarStore(undefined, produtosBase),
  };

  function abrir() {
    const { tela, parametro } = lerRota(location.hash);
    const nome = telas[tela] ? tela : 'painel';

    document.querySelectorAll('.menu a').forEach(a => {
      a.toggleAttribute('aria-current', a.dataset.tela === (menuAtivo[nome] ?? nome));
      if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
    });
    document.title = `${titulos[nome]} · Casa Ameixa (demo)`;

    telas[nome].render(conteudo, ctx, parametro);
    conteudo.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', abrir);
  abrir();
}

iniciar();
