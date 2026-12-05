// Runner em lote. Uso:
//   npm run evals            -> roda evals/casos.json contra o Claude de verdade (precisa de ANTHROPIC_API_KEY)
//   npm run evals -- --falso -> roda com o modelo de demonstração (só confere que o encanamento funciona)
// Sai com código 1 se algum caso falhar.
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { criarAvaliador } from "./minha-integracao.js";
import { modeloDemonstracao } from "../src/modelo-falso.js";

const falso = process.argv.includes("--falso");
if (!falso && !process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY não definida. Configure o .env ou rode `npm run evals -- --falso`.");
  process.exit(1);
}

const casos = JSON.parse(readFileSync(new URL("./casos.json", import.meta.url), "utf8"));
const modelo = process.env.MODELO_EVALS || process.env.MODELO_PRINCIPAL || undefined;
const avaliarCaso = criarAvaliador(falso ? modeloDemonstracao() : new Anthropic(), modelo);

console.log(`Rodando ${casos.length} caso(s) ${falso ? "com o MODELO FALSO" : `com ${modelo ?? "o modelo padrão"}`}...\n`);
let falhas = 0;
const inicio = Date.now();
for (const caso of casos) {
  process.stdout.write(`  ${caso.id.padEnd(34)} `);
  try {
    const { passou, detalhe } = await avaliarCaso(caso);
    console.log(passou ? "PASSOU" : "FALHOU", "—", detalhe ?? "");
    if (!passou) falhas++;
  } catch (erro) {
    console.log("ERRO   —", erro instanceof Error ? erro.message : erro);
    falhas++;
  }
}
console.log(`\n${casos.length - falhas}/${casos.length} passaram em ${((Date.now() - inicio) / 1000).toFixed(1)}s.`);
if (falhas > 0) process.exit(1);
