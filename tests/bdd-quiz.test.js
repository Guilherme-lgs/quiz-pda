// Cenários BDD da Semana 8 (docs/entregas/semana-08/CENARIOS-BDD.md).
// O nome de cada teste é a frase do cenário. NÃO edite para fazer passar.
import { test } from "node:test";
import assert from "node:assert/strict";
import { carregarBanco, montarQuiz } from "../src/quiz.js";

const banco = carregarBanco();

test("Cenário 1: aluno pede um quiz só de um tema e recebe só perguntas daquele tema, sem a resposta", () => {
  const quiz = montarQuiz(banco, { tema: "mcp", quantidade: 2 });
  assert.equal(quiz.length, 2);
  assert.ok(quiz.every((p) => p.tema === "mcp"), `temas recebidos: ${quiz.map((p) => p.tema)}`);
  assert.ok(quiz.every((p) => !("correta" in p)));
});
