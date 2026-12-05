// Cliente MCP mínimo para testar o server sem abrir o Claude Code (faz o papel do Inspector).
// Uso:
//   node scripts/chamar-mcp.js listar
//   node scripts/chamar-mcp.js buscar '{"tema":"mcp"}'
//   QUIZ_BANCO=mcp/fixtures/banco-com-injection.json node scripts/chamar-mcp.js buscar '{"tema":"mcp"}'
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

const [acao = "listar", argumentos = "{}"] = process.argv.slice(2);
const server = spawn(process.execPath, [new URL("../mcp/server.js", import.meta.url).pathname], {
  stdio: ["pipe", "pipe", "inherit"],
  env: process.env,
});

let proximoId = 1;
/** @type {Map<number, (msg: any) => void>} */
const pendentes = new Map();

createInterface({ input: server.stdout }).on("line", (linha) => {
  const msg = JSON.parse(linha);
  pendentes.get(msg.id)?.(msg);
});

/** @param {string} method @param {object} params */
function pedir(method, params) {
  const id = proximoId++;
  server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
  return new Promise((resolve) => pendentes.set(id, resolve));
}

await pedir("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "chamar-mcp", version: "1.0.0" },
});
server.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");

const resposta =
  acao === "listar"
    ? await pedir("tools/list", {})
    : await pedir("tools/call", { name: "buscar_perguntas", arguments: JSON.parse(argumentos) });

const r = resposta.result;
if (resposta.error) console.log("ERRO DO PROTOCOLO:", JSON.stringify(resposta.error, null, 2));
else if (acao === "listar") console.log(JSON.stringify(r.tools.map((t) => ({ name: t.name, inputSchema: t.inputSchema })), null, 2));
else console.log((r.isError ? "ERRO DA TOOL: " : "") + r.content.map((c) => c.text).join("\n"));

server.kill();
