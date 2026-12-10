// Gera a massa de dados da loja fictícia "Casa Ameixa".
// Uso: node scripts/gerar-dados.js
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { criarRng } from './rng.js';

const CATALOGO = [
  ['Vaso cerâmica 20 cm', 38], ['Vaso cerâmica 32 cm', 61], ['Cachepô fibra natural', 27],
  ['Manta tricô cinza', 72], ['Manta tricô areia', 72], ['Almofada linho 45x45', 34],
  ['Capa de almofada veludo', 19], ['Luminária de mesa madeira', 96], ['Cúpula linho', 41],
  ['Espelho redondo 60 cm', 118], ['Bandeja espelhada', 45], ['Porta-retrato 13x18', 16],
  ['Castiçal metal dourado', 22], ['Vela aromática 200 g', 14], ['Difusor de varetas', 24],
  ['Jogo americano rattan (4)', 39], ['Toalha de mesa 1,60 m', 52], ['Cesto organizador M', 31],
  ['Relógio de parede', 58], ['Quadro decorativo 40x60', 49], ['Escultura cerâmica', 66],
  ['Tapete sisal 1,00x1,50', 134], ['Prateleira flutuante', 43], ['Kit potes vidro (3)', 29],
];

// tarifa percentual, tarifa fixa por pedido, peso no sorteio
const CANAIS = [
  ['Marketplace A', 16, 6, 34],
  ['Marketplace B', 14, 4, 24],
  ['Marketplace C', 18, 0, 14],
  ['Marketplace D', 12, 3, 10],
  ['Loja própria', 4.5, 0, 18],
];

const IMPOSTO_PCT = 8;
const INICIO = Date.UTC(2026, 8, 1);
const DIAS = 91; // 01/09 a 30/11

const dinheiro = n => Math.round(n * 100) / 100;

function sortearPeso(rng, lista, idxPeso) {
  const total = lista.reduce((s, c) => s + c[idxPeso], 0);
  let r = rng() * total;
  for (const c of lista) {
    r -= c[idxPeso];
    if (r < 0) return c;
  }
  return lista[lista.length - 1];
}

export function gerarDados(semente = 2026) {
  const rng = criarRng(semente);

  const produtos = CATALOGO.map(([nome, custo], i) => ({
    sku: `CA-${String(i + 101).padStart(4, '0')}`,
    nome,
    custo: i === 7 || i === 19 ? null : custo,
    estoqueFull: Math.floor(rng() * 40) + 3,
  }));

  const pedidos = [];
  for (let n = 0; n < 150; n++) {
    const [canal, tarifaPct, tarifaFixa] = sortearPeso(rng, CANAIS, 3);
    const data = new Date(INICIO + Math.floor(rng() * DIAS) * 86400000).toISOString().slice(0, 10);

    const qtdItens = rng() < 0.78 ? 1 : 2;
    const itens = [];
    for (let k = 0; k < qtdItens; k++) {
      const idx = Math.floor(rng() * CATALOGO.length);
      const base = CATALOGO[idx][1];
      // markup entre 1,9x e 2,7x, com preço terminando em ,90
      const preco = Math.floor(base * (1.9 + rng() * 0.8)) + 0.9;
      itens.push({ sku: produtos[idx].sku, qtd: rng() < 0.85 ? 1 : 2, preco });
    }

    const sorteio = rng();
    const status = sorteio < 0.12 ? 'cancelado' : sorteio < 0.15 ? 'devolvido' : 'pago';
    const frete = rng() < 0.3 ? 0 : dinheiro(9 + rng() * 22);

    pedidos.push({
      id: String(48210 + n * 3 + Math.floor(rng() * 3)),
      data,
      canal,
      status,
      itens,
      frete,
      tarifaPct,
      tarifaFixa,
      impostoPct: IMPOSTO_PCT,
    });
  }

  pedidos.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
  return { produtos, pedidos };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { produtos, pedidos } = gerarDados();
  const pasta = new URL('../ferramentas/data/', import.meta.url);
  writeFileSync(new URL('produtos.json', pasta), JSON.stringify(produtos, null, 2) + '\n');
  writeFileSync(new URL('pedidos.json', pasta), JSON.stringify(pedidos, null, 2) + '\n');
  console.log(`${produtos.length} produtos e ${pedidos.length} pedidos gravados.`);
}
