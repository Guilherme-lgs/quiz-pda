// MCP server do Quiz PDA (transporte stdio).
// REGRA DE SERVER STDIO: nada de console.log aqui. O stdout é o cano do protocolo.
// Para depurar, use console.error.

import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import { carregarBanco, TEMAS } from "../src/quiz.js";
import { buscarPerguntas } from "./ferramentas.js";

// O caminho do banco é decidido por quem configura o server (variável de ambiente),
// nunca pelo modelo: a tool não recebe caminho de arquivo como parâmetro.
const banco = carregarBanco(process.env.QUIZ_BANCO ?? new URL("../data/perguntas.json", import.meta.url));

const server = new McpServer({ name: "quiz-pda", version: "1.0.0" });

server.registerTool(
  "buscar_perguntas",
  {
    description:
      "Busca perguntas do banco do Quiz PDA para o aluno treinar, filtrando por tema e/ou " +
      "por uma palavra do enunciado. Devolve no máximo 5 perguntas com enunciado e " +
      "alternativas, SEM a resposta certa. Use quando o aluno pedir perguntas para " +
      "estudar ou revisar um tema do curso.",
    inputSchema: z.object({
      tema: z.enum(TEMAS).optional().describe(`Tema do curso. Um de: ${TEMAS.join(", ")}.`),
      termo: z
        .string()
        .max(60)
        .optional()
        .describe("Palavra ou trecho curto para procurar no enunciado. Ex.: 'context rot'."),
    }),
  },
  async ({ tema, termo }) => {
    const resultado = buscarPerguntas(banco, { tema, termo });
    return { content: [{ type: "text", text: JSON.stringify(resultado, null, 2) }] };
  },
);

await server.connect(new StdioServerTransport());
console.error("quiz-pda MCP server no ar (stdio)");
