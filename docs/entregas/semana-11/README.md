# Semana 11 — Software com LLM dentro

| Item pedido | Onde está |
|---|---|
| Chamada real à API com **streaming** | `tutor()` em [`src/assistente.js`](../../../src/assistente.js) + rota `POST /api/tutor` (o texto aparece aos poucos na página) |
| **System prompt** | `SYSTEM_TUTOR` e `SYSTEM_GERADOR` em `src/assistente.js` |
| **Tool calling** | tool `buscar_perguntas` (a mesma lógica do MCP server da semana 4) |
| **Structured output** | `gerarPergunta()` com `output_config.format` = JSON Schema (`SCHEMA_PERGUNTA`) |
| **Loop determinístico** que valida em código | [`src/loop.js`](../../../src/loop.js) (`desistir()` implementado) + `validarPerguntaGerada()` |
| `npm test` verde (os 5 testes de `loop.test.js`) | [`tests/loop.test.js`](../../../tests/loop.test.js), copiado sem edição + [`tests/assistente.test.js`](../../../tests/assistente.test.js) |
| 5 casos de eval | [`evals/casos.json`](../../../evals/casos.json) |
| `RELATORIO-EVALS.md` | [RELATORIO-EVALS.md](RELATORIO-EVALS.md) |
| Deploy no Render | [`render.yaml`](../../../render.yaml) |

## Onde fica a validação que o modelo não faz sozinho

Em `validarPerguntaGerada()` (`src/assistente.js`). O JSON Schema garante o **formato**
(campos e tipos). O código garante o **sentido**:

1. as mesmas regras do banco (4 alternativas, sem repetidas, índice 0 a 3...);
2. o tema que voltou é o tema que eu pedi;
3. a pergunta não é cópia de uma que já existe;
4. o texto não parece uma ordem para o assistente (reusa a quarentena da semana 4);
5. a alternativa certa não é a única muito mais longa (regra do `reference.md` da skill).

Se qualquer regra falhar, `rodarLoop()` pede de novo (até 3 vezes) e, se não der, devolve
`{ ok: false, motivo, tentativas }` — a página mostra "Não deu: <motivo>".

## Modo demonstração

Sem `ANTHROPIC_API_KEY`, o app usa `src/modelo-falso.js` e mostra "Modo demonstração" na
página. Assim ele nunca cai no deploy por falta de chave. Com a chave, usa o Claude.

## Como rodar com o Claude de verdade

```bash
cp .env.example .env      # e coloque a sua chave no .env
npm start                 # http://localhost:3000 -> "Conectado ao Claude."
npm run evals             # roda os 5 casos e cole a saída no RELATORIO-EVALS.md
```

## Deploy no Render (passo a passo)

1. Antes do primeiro push: `git log --all --oneline -- .env` tem que sair **vazio**
   (o `.env` nunca foi commitado). O `.gitignore` já ignora o `.env`.
2. No Render: **New > Blueprint**, escolha o repositório `quiz-pda`. Ele lê o `render.yaml`.
3. Quando ele pedir `ANTHROPIC_API_KEY`, cole a chave **no painel** (nunca no código).
4. Espere o deploy e abra a URL `https://quiz-pda-xxxx.onrender.com`. A página deve
   mostrar "Conectado ao Claude." **Tire print e cole a URL no formulário.**

## Parágrafo para o dono do negócio

Hoje, montar perguntas de revisão para a turma toma tempo da facilitadora, e o aluno que
trava num conceito não tem a quem perguntar fora da aula. Este assistente explica os temas
do curso na hora, com a resposta aparecendo aos poucos como numa conversa, e cria
perguntas novas de quiz a partir de um assunto. A parte importante é que o sistema não
confia cegamente no que a IA escreve: antes de mostrar uma pergunta nova, o código confere
se ela tem 4 alternativas diferentes, só uma certa, se é do assunto pedido e se não repete
uma pergunta que já existe. Uma IA às vezes entrega algo que parece certo e não está, e uma
pergunta de quiz errada ensina o aluno errado.
