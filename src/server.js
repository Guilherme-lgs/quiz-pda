// Servidor HTTP mínimo (só módulos nativos do Node). Serve a página e a API do quiz.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { carregarBanco, montarQuiz } from "./quiz.js";

const PORTA = Number(process.env.PORT ?? 3000);
const banco = carregarBanco();

/** @param {import("node:http").ServerResponse} res @param {number} status @param {unknown} corpo */
function json(res, status, corpo) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(corpo));
}

const servidor = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");

  if (req.method === "GET" && url.pathname === "/") {
    const html = await readFile(new URL("../public/index.html", import.meta.url));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(html);
  }

  if (req.method === "GET" && url.pathname === "/api/quiz") {
    const quantidade = Number(url.searchParams.get("quantidade") ?? 5);
    return json(res, 200, montarQuiz(banco, { quantidade }));
  }

  json(res, 404, { erro: "rota não encontrada" });
});

servidor.listen(PORTA, () => console.log(`Quiz PDA rodando em http://localhost:${PORTA}`));
