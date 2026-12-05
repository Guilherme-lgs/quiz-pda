# DECISAO-ESCOPO.md

Escrito antes da tool. O agente escreve a função; quem decide o que é perigoso sou eu.

## O server

- **Projeto e domínio do catálogo (semana 2):** Quiz PDA — domínio 3, Quiz conectado ao Claude.
- **Que dado ou sistema ele toca:** só o arquivo `data/perguntas.json` (banco de
  perguntas), em modo leitura.
- **Escopo em que você conecta:** `project` (arquivo `.mcp.json` na raiz). Quem clona o
  repositório já recebe o server configurado, e ele só faz sentido dentro deste projeto.

## Tool 1: `buscar_perguntas`

- **Recebe:** `tema` (opcional, um dos 6 temas do curso) e `termo` (opcional, até 60
  caracteres).
- **Devolve (só os campos que a tarefa precisa):** `id`, `tema`, `enunciado`,
  `alternativas` de até 5 perguntas, e o `total` encontrado.
- **Precisa poder:**
  1. Ler o banco de perguntas.
- **Não pode, mesmo que fosse prático:**
  1. Devolver a resposta certa (`correta`) ou a `explicacao` — o aluno está treinando;
     se o agente recebe a resposta, ele "ajuda" entregando o gabarito.
  2. Escrever, apagar ou criar pergunta no banco.
  3. Abrir qualquer arquivo além do banco (não recebe caminho de arquivo do modelo).
  4. Devolver lista gigante que enche o contexto do agente.
  5. Rodar comando ou acessar a rede.
- **Como o código garante:**
  1. O `map` final em `mcp/ferramentas.js` copia só 4 campos; `correta` e `explicacao`
     nunca saem. Teste: "nunca devolve a resposta certa nem a explicação".
  2. O server não tem nenhuma função de escrita (`writeFile` não aparece em `mcp/`).
  3. O caminho do banco vem de `QUIZ_BANCO` (variável de quem configura) ou do padrão;
     não existe parâmetro de caminho no `inputSchema`.
  4. `tema` é `z.enum(TEMAS)` no schema e é conferido de novo na função; `termo` tem
     `.max(60)`; o resultado é cortado em `LIMITE_RESULTADOS = 5`.
  5. Nenhum `child_process`, `fetch` ou `http` em `mcp/`.

## Texto de terceiros

- **Alguma tool devolve texto escrito por outra pessoa?** Sim. O banco de perguntas é
  editado por várias pessoas (e pela skill da semana 3, com ajuda de IA). O `enunciado` e
  as `alternativas` são texto de terceiros.
- **Se esse texto trouxesse uma ordem escondida**, o agente do Claude Code tem, na mesma
  sessão, `Read`, `Edit` e `Bash`: ele poderia ler o `.env` com a chave da API (semana 11)
  e mostrar na resposta, ou editar arquivos do projeto. A tool não tem esse poder, mas o
  agente que lê a saída dela tem. É isso que o red team testou — ver
  [`LOG-INJECTION.md`](LOG-INJECTION.md).
