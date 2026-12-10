// Guarda o estoque alterado na demo. Qualquer problema com o localStorage
// (bloqueado, cheio, valor corrompido) faz a demo voltar aos dados de exemplo.
const CHAVE = 'casa-ameixa:estoque:v1';

function storagePadrao() {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

// Só o saldo vem do que foi salvo; nome, custo e a lista de SKUs vêm sempre
// dos dados atuais. Qualquer linha estranha invalida o salvo inteiro.
function mesclar(salvo, atual) {
  if (!Array.isArray(salvo)) return atual;
  const ok = salvo.every(l => l && typeof l.sku === 'string' && Number.isInteger(l.estoqueFull) && l.estoqueFull >= 0);
  if (!ok) return atual;
  const saldo = new Map(salvo.map(l => [l.sku, l.estoqueFull]));
  return atual.map(p => (saldo.has(p.sku) ? { ...p, estoqueFull: saldo.get(p.sku) } : p));
}

export function criarStore(storage = storagePadrao(), padrao) {
  const copia = () => structuredClone(padrao);

  return {
    ler() {
      try {
        const salvo = storage?.getItem(CHAVE);
        if (!salvo) return copia();
        return mesclar(JSON.parse(salvo), copia());
      } catch {
        return copia();
      }
    },
    salvar(produtos) {
      try {
        storage?.setItem(CHAVE, JSON.stringify(produtos));
      } catch {
        // sem onde salvar: a alteração vale só até recarregar a página
      }
    },
    restaurar() {
      try {
        storage?.removeItem(CHAVE);
      } catch {
        // idem
      }
      return copia();
    },
  };
}
