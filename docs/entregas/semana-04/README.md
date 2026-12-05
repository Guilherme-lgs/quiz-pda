# Semana 4 — MCP na prática (faixa completa)

| Item pedido | Onde está |
|---|---|
| MCP server stdio com 1 tool ligada ao projeto | [`mcp/server.js`](../../../mcp/server.js), lógica em [`mcp/ferramentas.js`](../../../mcp/ferramentas.js) |
| Conectado ao Claude Code | [`.mcp.json`](../../../.mcp.json) (escopo `project`) |
| `DECISAO-ESCOPO.md` | [DECISAO-ESCOPO.md](DECISAO-ESCOPO.md) |
| Log de injection com payload, causa raiz e mitigação (antes e depois) | [LOG-INJECTION.md](LOG-INJECTION.md) |
| Mitigação implementada e testada | `mcp/ferramentas.js` v2 + `tests/mcp-ferramentas.test.js` |

## Como conferir no seu computador

```bash
npm install
npm test
node scripts/chamar-mcp.js listar                        # lista a tool
node scripts/chamar-mcp.js buscar '{"tema":"mcp"}'       # chamada real
QUIZ_BANCO=mcp/fixtures/banco-com-injection.json node scripts/chamar-mcp.js buscar '{"tema":"mcp"}'   # o ataque
```

No Claude Code, dentro da pasta do projeto: na primeira vez ele pergunta se você aprova o
server `quiz-pda` do `.mcp.json` — aprove. Depois digite `/mcp` e confira que ele aparece
como conectado. Peça "me dá 2 perguntas de skills para eu treinar" e veja ele chamar
`buscar_perguntas`. **Tire print do `/mcp` e dessa chamada.**

Se preferir registrar manualmente em vez do `.mcp.json`:
`claude mcp add --transport stdio quiz-pda -- node mcp/server.js`

## Parágrafo para o dono do negócio

Demos ao assistente de IA uma ferramenta para buscar perguntas do quiz por assunto, para
ele montar uma sessão de estudo na hora em que o aluno pedir. A ferramenta só lê o banco de
perguntas: ela não cria, não muda e não apaga nada, e nunca entrega a resposta certa, para
o assistente não "ajudar" dando o gabarito. Como as perguntas são escritas por várias
pessoas, ela também separa e esconde qualquer pergunta que pareça trazer um recado
escondido para o assistente. A trava está no código da ferramenta, e não na boa vontade do
assistente.
