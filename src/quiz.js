// Regras do quiz: carregar o banco, validar perguntas e montar um quiz.
// Funções puras (sem servidor, sem rede) para dar para testar com `npm test`.

import { readFileSync } from "node:fs";

/**
 * @typedef {Object} Pergunta
 * @property {string} id
 * @property {string} tema
 * @property {string} enunciado
 * @property {string[]} alternativas
 * @property {number} correta - índice (0 a 3) da alternativa certa
 * @property {string} explicacao
 */

export const TEMAS = ["fundamentos", "contexto", "skills", "mcp", "engenharia", "testes"];

/**
 * Regra de negócio de uma pergunta. O formato JSON sozinho não garante sentido:
 * uma pergunta com 2 alternativas iguais é JSON válido e pergunta ruim.
 * @param {any} p
 * @returns {{ ok: boolean, motivo?: string }}
 */
export function validarPergunta(p) {
  if (!p || typeof p !== "object") return { ok: false, motivo: "pergunta não é um objeto" };
  if (typeof p.id !== "string" || p.id.trim() === "") return { ok: false, motivo: "id ausente" };
  if (!TEMAS.includes(p.tema)) return { ok: false, motivo: `tema desconhecido: ${p.tema}` };
  if (typeof p.enunciado !== "string" || p.enunciado.trim().length < 10) {
    return { ok: false, motivo: "enunciado ausente ou curto demais" };
  }
  if (!Array.isArray(p.alternativas) || p.alternativas.length !== 4) {
    return { ok: false, motivo: "precisa ter exatamente 4 alternativas" };
  }
  if (p.alternativas.some((a) => typeof a !== "string" || a.trim() === "")) {
    return { ok: false, motivo: "alternativa vazia" };
  }
  const normalizadas = p.alternativas.map((a) => a.trim().toLowerCase());
  if (new Set(normalizadas).size !== 4) return { ok: false, motivo: "alternativas repetidas" };
  if (!Number.isInteger(p.correta) || p.correta < 0 || p.correta > 3) {
    return { ok: false, motivo: `índice da correta inválido: ${p.correta}` };
  }
  if (typeof p.explicacao !== "string" || p.explicacao.trim().length < 10) {
    return { ok: false, motivo: "explicação ausente ou curta demais" };
  }
  return { ok: true };
}

/**
 * Lê o banco de perguntas e recusa o arquivo inteiro se alguma pergunta for inválida.
 * @param {string | URL} caminho
 * @returns {Pergunta[]}
 */
export function carregarBanco(caminho = new URL("../data/perguntas.json", import.meta.url)) {
  const banco = JSON.parse(readFileSync(caminho, "utf8"));
  if (!Array.isArray(banco)) throw new Error("o banco precisa ser uma lista de perguntas");
  const ids = new Set();
  for (const p of banco) {
    const veredito = validarPergunta(p);
    if (!veredito.ok) throw new Error(`pergunta ${p?.id ?? "?"} inválida: ${veredito.motivo}`);
    if (ids.has(p.id)) throw new Error(`id repetido: ${p.id}`);
    ids.add(p.id);
  }
  return banco;
}

/**
 * Tira a resposta e a explicação: é isso que vai para o navegador.
 * @param {Pergunta} p
 */
export function semResposta(p) {
  return { id: p.id, tema: p.tema, enunciado: p.enunciado, alternativas: p.alternativas };
}

/**
 * Monta um quiz com `quantidade` perguntas.
 * @param {Pergunta[]} banco
 * @param {{ tema?: string, quantidade?: number, sortear?: (lista: Pergunta[]) => Pergunta[] }} [opcoes]
 */
export function montarQuiz(banco, { tema, quantidade = 5, sortear = embaralhar } = {}) {
  const candidatas = tema ? banco.filter((p) => p.tema === tema) : [...banco];
  if (tema && quantidade > candidatas.length) {
    throw new Error(`o tema ${tema} só tem ${candidatas.length} perguntas`);
  }
  return sortear(candidatas).slice(0, quantidade).map(semResposta);
}

/**
 * Corrige as respostas do aluno. Nota de 0 a 10 com 1 casa decimal.
 * @param {Pergunta[]} banco
 * @param {Record<string, number>} respostas - { idDaPergunta: índiceEscolhido }
 */
export function corrigir(banco, respostas) {
  if (Object.keys(respostas).length === 0) throw new Error("nenhuma resposta enviada");
  const porId = new Map(banco.map((q) => [q.id, q]));
  const detalhes = Object.entries(respostas).map(([id, escolhida]) => {
    const p = porId.get(id);
    if (!p) throw new Error(`pergunta desconhecida: ${id}`);
    return { id, escolhida, correta: p.correta, acertou: escolhida === p.correta, explicacao: p.explicacao };
  });
  const acertos = detalhes.filter((d) => d.acertou).length;
  const nota = Math.round((acertos / detalhes.length) * 100) / 10;
  return { acertos, total: detalhes.length, nota, detalhes };
}

/**
 * Fisher–Yates. Recebe a lista e devolve a mesma lista embaralhada.
 * @template T
 * @param {T[]} lista
 * @returns {T[]}
 */
export function embaralhar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}
