// Confere o banco de perguntas com as mesmas regras do servidor.
// Uso: npm run validar-banco
import { carregarBanco } from "../src/quiz.js";

try {
  const banco = carregarBanco();
  const porTema = Object.groupBy(banco, (p) => p.tema);
  console.log(`OK: ${banco.length} perguntas válidas.`);
  for (const [tema, lista] of Object.entries(porTema)) console.log(`  ${tema}: ${lista?.length ?? 0}`);
} catch (erro) {
  console.error(`ERRO: ${erro instanceof Error ? erro.message : erro}`);
  process.exit(1);
}
