// "#pedido/48213" -> { tela: 'pedido', parametro: '48213' }
export function lerRota(hash) {
  try {
    const [tela, parametro] = decodeURIComponent(hash.replace(/^#/, '')).split('/');
    return { tela, parametro };
  } catch {
    return { tela: 'painel', parametro: undefined };
  }
}
