// Limite de pedidos por IP nas rotas que gastam crédito da API (achado 1 da revisão humana).
// Em memória: suficiente para 1 instância no Render free. Reinicia junto com o servidor.

/**
 * @param {{ maximo: number, janelaMs: number, agora?: () => number }} opcoes
 */
export function criarLimite({ maximo, janelaMs, agora = Date.now }) {
  /** @type {Map<string, number[]>} */
  const pedidos = new Map();

  /** @param {string} chave - normalmente o IP */
  return function permitir(chave) {
    const t = agora();
    const recentes = (pedidos.get(chave) ?? []).filter((instante) => t - instante < janelaMs);
    if (recentes.length >= maximo) {
      pedidos.set(chave, recentes);
      return false;
    }
    recentes.push(t);
    pedidos.set(chave, recentes);
    return true;
  };
}
