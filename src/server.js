// Servidor HTTP mínimo (só módulos nativos do Node). Serve a página e a API do quiz.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { carregarBanco, montarQuiz, corrigir, TEMAS } from "./quiz.js";

const PORTA = Number(process.env.PORT ?? 3000);
const LIMITE_CORPO = 10_000; // bytes: respostas de um quiz são pequenas
const banco = carregarBanco();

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
