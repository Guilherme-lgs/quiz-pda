// "Build" do projeto: valida o banco de perguntas e monta a pasta dist/ que vai para produção.
// Falha (código 1) se o banco estiver inválido, então pergunta quebrada nunca chega ao ar.
import { cpSync, rmSync, mkdirSync } from "node:fs";
import { carregarBanco } from "../src/quiz.js";

const raiz = new URL("../", import.meta.url);
const dist = new URL("dist/", raiz);

const banco = carregarBanco();
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const pasta of ["src", "public", "data"]) {
  cpSync(new URL(pasta, raiz), new URL(pasta, dist), { recursive: true });
}
console.log(`build ok: ${banco.length} perguntas válidas, dist/ montado`);
