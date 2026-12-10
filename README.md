# Demos

Versões públicas de ferramentas que construí para o e-commerce onde trabalho. Os projetos originais são privados porque usam dados reais da loja. Aqui tudo roda no navegador, com uma loja inventada (Casa Ameixa).

**Ver online:** https://luidyteles.github.io/demos/

## Ferramentas E-commerce

Uma central que responde "quanto sobrou dessa venda?". Na demo dá para:

- ver faturamento e margem de contribuição por canal, filtrando período e canal;
- abrir um pedido e conferir a margem linha a linha (tarifa do canal, frete, imposto e custo);
- calcular o preço de venda para uma margem desejada e conferir a margem de um preço que já está no ar;
- registrar uma baixa de envio Full e ver o saldo mudar (fica salvo no navegador).

O sistema original roda em Node.js com Express e PostgreSQL, puxa pedidos, produtos e notas do ERP (Olist Tiny) e integra 5 canais de venda, 1 ERP e 2 APIs de nota fiscal.

## Dados

Nada aqui é real. Os 150 pedidos e 24 produtos saem de `scripts/gerar-dados.js`, com semente fixa: rodar de novo gera exatamente os mesmos arquivos.

```
npm run dados
```

## Rodar localmente

Não tem build nem dependências. Precisa só do Node 22 para os testes.

```
npm test
python -m http.server 4173
```

Depois abra http://localhost:4173/ferramentas/.

## Organização

```
ferramentas/
  assets/css/   base, componentes, layout e estilos de cada tela
  assets/js/core/      regras (margem, preço, resumo, estoque), testadas em tests/
  assets/js/modules/   uma tela por arquivo
  data/         JSON gerado pelo script
scripts/        gerador de dados
tests/          node --test
```

Ícones: [Lucide](https://lucide.dev) (ISC).
