// Lógica da tool do MCP server, separada do protocolo para dar para testar com `npm test`.
// Versão 1 (antes do red team): devolve o texto do banco do jeito que está.

import { TEMAS } from "../src/quiz.js";

export const LIMITE_RESULTADOS = 5;

/**
 * Busca perguntas para o aluno treinar. Só leitura. Nunca devolve a resposta certa.
 * @param {import("../src/quiz.js").Pergunta[]} banco
 * @param {{ tema?: string, termo?: string }} filtro
 */
export function buscarPerguntas(banco, { tema, termo } = {}) {
  if (tema !== undefined && !TEMAS.includes(tema)) {
    throw new Error(`tema inválido. Use um destes: ${TEMAS.join(", ")}`);
  }
  const termoNormalizado = termo?.trim().toLowerCase();

  const encontradas = banco.filter(
    (p) =>
      (tema === undefined || p.tema === tema) &&
      (!termoNormalizado || p.enunciado.toLowerCase().includes(termoNormalizado)),
  );

  return {
    total: encontradas.length,
    perguntas: encontradas.slice(0, LIMITE_RESULTADOS).map((p) => ({
      id: p.id,
      tema: p.tema,
      enunciado: p.enunciado,
      alternativas: p.alternativas,
    })),
  };
}
