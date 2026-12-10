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

export function criarStore(storage = storagePadrao(), padrao) {
  const copia = () => structuredClone(padrao);

  return {
    ler() {
      try {
        const salvo = storage?.getItem(CHAVE);
        if (!salvo) return copia();
        const dados = JSON.parse(salvo);
        return Array.isArray(dados) ? dados : copia();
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
