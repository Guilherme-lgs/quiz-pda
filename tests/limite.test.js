import { test } from "node:test";
import assert from "node:assert/strict";
import { criarLimite } from "../src/limite.js";

test("permite até o máximo na janela, bloqueia o seguinte e libera quando a janela passa", () => {
  let agora = 0;
  const permitir = criarLimite({ maximo: 2, janelaMs: 60_000, agora: () => agora });
  assert.equal(permitir("ip-1"), true);
  assert.equal(permitir("ip-1"), true);
  assert.equal(permitir("ip-1"), false);
  assert.equal(permitir("ip-2"), true, "outro IP tem a própria cota");
  agora = 60_001;
  assert.equal(permitir("ip-1"), true);
});
