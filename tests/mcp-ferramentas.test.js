import { test } from "node:test";
import assert from "node:assert/strict";
import { carregarBanco } from "../src/quiz.js";
import { buscarPerguntas, LIMITE_RESULTADOS } from "../mcp/ferramentas.js";

const banco = carregarBanco();

test("buscar_perguntas filtra por tema", () => {
  const { perguntas } = buscarPerguntas(banco, { tema: "mcp" });
  assert.ok(perguntas.length > 0);
  assert.ok(perguntas.every((p) => p.tema === "mcp"));
});

test("buscar_perguntas filtra por termo do enunciado, sem diferenciar maiúsculas", () => {
  const { perguntas } = buscarPerguntas(banco, { termo: "TEMPERATURA" });
  assert.deepEqual(
    perguntas.map((p) => p.id),
    ["fund-02"],
  );
});

test("buscar_perguntas nunca devolve a resposta certa nem a explicação", () => {
  const { perguntas } = buscarPerguntas(banco, {});
  for (const p of perguntas) {
    assert.deepEqual(Object.keys(p).sort(), ["alternativas", "enunciado", "id", "tema"]);
  }
});

test("buscar_perguntas devolve no máximo o limite, mas informa o total", () => {
  const resultado = buscarPerguntas(banco, {});
  assert.equal(resultado.perguntas.length, LIMITE_RESULTADOS);
  assert.equal(resultado.total, banco.length);
});

test("buscar_perguntas recusa tema fora da lista", () => {
  assert.throws(() => buscarPerguntas(banco, { tema: "../../etc/passwd" }), /tema inválido/);
});
