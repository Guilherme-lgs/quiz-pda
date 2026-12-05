// Servidor HTTP mínimo (só módulos nativos do Node). Serve a página e a API do quiz.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import Anthropic from "@anthropic-ai/sdk";
import { carregarBanco, montarQuiz, corrigir, TEMAS } from "./quiz.js";
import { criarAssistente } from "./assistente.js";
import { modeloDemonstracao } from "./modelo-falso.js";
import { criarLimite } from "./limite.js";

const PORTA = Number(process.env.PORT ?? 3000);
const LIMITE_CORPO = 10_000; // bytes: respostas de um quiz são pequenas
const banco = carregarBanco();

// Com chave: Claude de verdade. Sem chave: modo demonstração (respostas fixas), para o app
// nunca quebrar no deploy só porque a variável de ambiente não foi configurada.
const temChave = Boolean(process.env.ANTHROPIC_API_KEY);
const assistente = criarAssistente({
  anthropic: temChave ? new Anthropic() : modeloDemonstracao(),
  banco,
  // "|| undefined": MODELO_PRINCIPAL= vazio no .env vira "" e quebraria toda chamada (achado 2).
  modelo: process.env.MODELO_PRINCIPAL || undefined,
});

// Rotas de IA gastam crédito da chave: no máximo 10 pedidos por minuto por IP (achado 1).
const permitirIA = criarLimite({ maximo: Number(process.env.LIMITE_IA_POR_MINUTO ?? 10), janelaMs: 60_000 });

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

    const rotaDeIA = req.method === "POST" && ["/api/tutor", "/api/gerar-pergunta"].includes(url.pathname);
    if (rotaDeIA && !permitirIA(req.socket.remoteAddress ?? "?")) {
      return json(res, 429, { erro: "Muitos pedidos ao tutor. Espere um minuto e tente de novo." });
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
      if (!("motivo" in resultado)) return json(res, 200, resultado);
      // O motivo completo fica no log do servidor; o navegador não recebe mensagem crua da API.
      console.error("gerar-pergunta desistiu:", resultado.motivo);
      const falhaDaApi = resultado.motivo.includes("chamada ao modelo falhou");
      return json(res, falhaDaApi ? 502 : 422, {
        ok: false,
        tentativas: resultado.tentativas,
        motivo: falhaDaApi ? "o serviço de IA não respondeu; tente de novo mais tarde" : resultado.motivo,
      });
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
