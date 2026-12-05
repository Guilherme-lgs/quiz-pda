// Cenários BDD da Semana 8 (docs/entregas/semana-08/CENARIOS-BDD.md).
// O nome de cada teste é a frase do cenário. NÃO edite para fazer passar.
import { test } from "node:test";
import assert from "node:assert/strict";
import { carregarBanco, montarQuiz, corrigir } from "../src/quiz.js";

const banco = carregarBanco();

test("Cenário 1: aluno pede um quiz só de um tema e recebe só perguntas daquele tema, sem a resposta", () => {
  const quiz = montarQuiz(banco, { tema: "mcp", quantidade: 2 });
  assert.equal(quiz.length, 2);
  assert.ok(quiz.every((p) => p.tema === "mcp"), `temas recebidos: ${quiz.map((p) => p.tema)}`);
  assert.ok(quiz.every((p) => !("correta" in p)));
});

test("Cenário 2: aluno envia as respostas e recebe a nota de 0 a 10 com a correção de cada pergunta", () => {
  // fund-01: certa = 1 | fund-02: certa = 0 | ctx-01: certa = 2
  const resultado = corrigir(banco, { "fund-01": 1, "fund-02": 0, "ctx-01": 0 });
  assert.equal(resultado.acertos, 2);
  assert.equal(resultado.total, 3);
  assert.equal(resultado.nota, 6.7);
  const ctx = resultado.detalhes.find((d) => d.id === "ctx-01");
  assert.deepEqual(
    { acertou: ctx?.acertou, correta: ctx?.correta },
    { acertou: false, correta: 2 },
  );
  assert.match(ctx?.explicacao ?? "", /context rot/);
});

test("Cenário 3 (limite): aluno pede mais perguntas do que o tema tem e o pedido é recusado", () => {
  assert.throws(() => montarQuiz(banco, { tema: "testes", quantidade: 5 }), {
    message: "o tema testes só tem 2 perguntas",
  });
});
