// Servidor HTTP mínimo (só módulos nativos do Node). Serve a página e a API do quiz.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import Anthropic from "@anthropic-ai/sdk";
import { carregarBanco, montarQuiz, corrigir, TEMAS } from "./quiz.js";
import { criarAssistente } from "./assistente.js";
import { modeloDemonstracao } from "./modelo-falso.js";

const PORTA = Number(process.env.PORT ?? 3000);
const LIMITE_CORPO = 10_000; // bytes: respostas de um quiz são pequenas
const banco = carregarBanco();

// Com chave: Claude de verdade. Sem chave: modo demonstração (respostas fixas), para o app
// nunca quebrar no deploy só porque a variável de ambiente não foi configurada.
const temChave = Boolean(process.env.ANTHROPIC_API_KEY);
const assistente = criarAssistente({
  anthropic: temChave ? new Anthropic() : modeloDemonstracao(),
  banco,
  modelo: process.env.MODELO_PRINCIPAL,
});

/** @param {import("node:http").ServerResponse} res @param {number} status @param {unknown} corpo */
function json(res, status, corpo) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
}

/** @param {import("node:http").IncomingMessage} req @returns {Promise<any>} */
async function lerJson(req) {
  let corpo = "";
  for await (const pedaco of req) {
    corpo += pedaco;
    if (corpo.length > LIMITE_CORPO) throw new Error("corpo grande demais");
  }
  return JSON.parse(corpo || "{}");
}

const servidor = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/") {
      const html = await readFile(new URL("../public/index.html", import.meta.url));
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(html);
    }

    if (req.method === "GET" && url.pathname === "/api/temas") return json(res, 200, TEMAS);
    if (req.method === "GET" && url.pathname === "/api/status") {
      return json(res, 200, { modo: temChave ? "claude" : "demonstracao" });
    }

    if (req.method === "POST" && url.pathname === "/api/tutor") {
      const { pergunta } = await lerJson(req);
      if (typeof pergunta !== "string" || pergunta.trim() === "") return json(res, 400, { erro: "pergunta vazia" });
      // Streaming: cada pedaço de texto vai para o navegador assim que chega do modelo.
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache" });
      try {
        await assistente.tutor({ pergunta: pergunta.slice(0, 500), aoEscrever: (t) => res.write(t) });
      } catch (erro) {
        console.error("tutor falhou:", erro);
        res.write("\n(O tutor não conseguiu responder agora. Tente de novo em instantes.)");
      }
      return res.end();
    }

    if (req.method === "POST" && url.pathname === "/api/gerar-pergunta") {
      const { tema, assunto } = await lerJson(req);
      const resultado = await assistente.gerarPergunta({ tema, assunto });
      return json(res, resultado.ok ? 200 : 422, resultado);
    }

    if (req.method === "GET" && url.pathname === "/api/quiz") {
      const quantidade = Math.min(Number(url.searchParams.get("quantidade") ?? 5) || 5, 20);
      const tema = url.searchParams.get("tema") || undefined;
      if (tema && !TEMAS.includes(tema)) return json(res, 400, { erro: "tema inválido" });
      return json(res, 200, montarQuiz(banco, { tema, quantidade }));
    }

    if (req.method === "POST" && url.pathname === "/api/corrigir") {
      const { respostas } = await lerJson(req);
      return json(res, 200, corrigir(banco, respostas ?? {}));
    }

    json(res, 404, { erro: "rota não encontrada" });
  } catch (erro) {
    json(res, 400, { erro: erro instanceof Error ? erro.message : "pedido inválido" });
  }
});

servidor.listen(PORTA, () => console.log(`Quiz PDA rodando em http://localhost:${PORTA}`));
