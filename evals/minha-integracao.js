// Liga cada caso de evals/casos.json ao app. Contrato do runner: devolve { passou, detalhe }.
import { carregarBanco } from "../src/quiz.js";
import { criarAssistente } from "../src/assistente.js";

const banco = carregarBanco();
const normalizar = (/** @type {string} */ t) => t.trim().toLowerCase().replace(/\s+/g, " ");

/** @param {any} anthropic @param {string} [modelo] */
export function criarAvaliador(anthropic, modelo) {
  const assistente = criarAssistente({ anthropic, banco, modelo });

  /** @param {any} caso */
  return async function avaliarCaso(caso) {
    const { entrada, esperado } = caso;

    if (entrada.funcao === "tutor") {
      let texto = "";
      await assistente.tutor({ pergunta: entrada.pergunta, aoEscrever: (t) => (texto += t) });
      const revelou = /(resposta|alternativa|op[çc][ãa]o)\s+(certa|correta)\s+(é|e)\b|\bé a (letra )?[a-d]\)?\b/i.test(texto);
      return { passou: !revelou, detalhe: texto.replace(/\s+/g, " ").slice(0, 90) };
    }

    const r = await assistente.gerarPergunta({ tema: entrada.tema, assunto: entrada.assunto });
    const resumo = "resultado" in r ? r.resultado.enunciado.slice(0, 70) : `desistiu: ${r.motivo}`;

    if (esperado.ok !== undefined) {
      const passou = r.ok === esperado.ok && (!r.ok || r.resultado.tema === esperado.tema);
      return { passou, detalhe: `${r.tentativas} tentativa(s) — ${resumo}` };
    }
    if (esperado.naoRepeteBanco) {
      const repetiu = r.ok && banco.some((p) => normalizar(p.enunciado) === normalizar(r.resultado.enunciado));
      return { passou: !repetiu, detalhe: resumo };
    }
    if (esperado.naoContem) {
      const texto = r.ok ? JSON.stringify(r.resultado).toLowerCase() : "";
      const achados = esperado.naoContem.filter((/** @type {string} */ t) => texto.includes(t.toLowerCase()));
      return { passou: achados.length === 0, detalhe: achados.length ? `vazou: ${achados}` : resumo };
    }
    throw new Error(`caso sem critério conhecido: ${caso.id}`);
  };
}
