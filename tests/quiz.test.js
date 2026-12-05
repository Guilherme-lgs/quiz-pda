import { test } from "node:test";
import assert from "node:assert/strict";
import { carregarBanco, validarPergunta, montarQuiz, corrigir } from "../src/quiz.js";

const valida = {
  id: "t-01",
  tema: "testes",
  enunciado: "Qual commit vem primeiro no ciclo red/green?",
  alternativas: ["Teste", "Implementação", "Refactor", "Nenhum"],
  correta: 0,
  explicacao: "O teste falhando vem antes da implementação.",
};

test("o banco real de perguntas carrega sem erro", () => {
  const banco = carregarBanco();
  assert.ok(banco.length >= 10);
});

test("validarPergunta aceita uma pergunta bem formada", () => {
  assert.deepEqual(validarPergunta(valida), { ok: true });
});

test("validarPergunta recusa alternativas repetidas", () => {
  const resultado = validarPergunta({ ...valida, alternativas: ["A", "a", "B", "C"] });
  assert.deepEqual(resultado, { ok: false, motivo: "alternativas repetidas" });
});

test("validarPergunta recusa índice da correta fora de 0..3", () => {
  const resultado = validarPergunta({ ...valida, correta: 4 });
  assert.equal(resultado.ok, false);
  assert.match(resultado.motivo ?? "", /correta/);
});

test("montarQuiz devolve a quantidade pedida e não manda a resposta para o navegador", () => {
  const quiz = montarQuiz(carregarBanco(), { quantidade: 3 });
  assert.equal(quiz.length, 3);
  for (const p of quiz) {
    assert.equal("correta" in p, false);
    assert.equal("explicacao" in p, false);
  }
});

test("corrigir recusa envio vazio e pergunta que não existe no banco", () => {
  const banco = carregarBanco();
  assert.throws(() => corrigir(banco, {}), /nenhuma resposta/);
  assert.throws(() => corrigir(banco, { "nao-existe": 0 }), /pergunta desconhecida: nao-existe/);
});
