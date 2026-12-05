// Teste QUEBRADO DE PROPÓSITO para provar que o CI bloqueia o merge (Semana 8).
// Este PR nunca deve ser mesclado. Feche sem mesclar depois de tirar o print.
import { test } from "node:test";
import assert from "node:assert/strict";
import { montarQuiz, carregarBanco } from "../src/quiz.js";

test("PR quebrado: espera 99 perguntas num quiz de 5 (falha de propósito)", () => {
  assert.equal(montarQuiz(carregarBanco(), { quantidade: 5 }).length, 99);
});
