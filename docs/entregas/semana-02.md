# Semana 2 — Prompt, contexto e o nascimento do projeto

**Domínio escolhido:** 3 — Quiz conectado ao Claude (o default do catálogo).

## O que foi entregue

| Item pedido | Onde está |
|---|---|
| `CLAUDE.md` com contexto, 1 convenção técnica e 1 comando útil | [`CLAUDE.md`](../../CLAUDE.md) |
| Esqueleto funcional gerado com prompt específico | `src/quiz.js`, `src/server.js`, `public/index.html`, `data/perguntas.json` |
| Comando de teste que roda | `npm test` |
| Parágrafo para o dono do negócio | [`README.md`](../../README.md), seção "O problema" |

## O prompt usado para gerar o esqueleto

Os três controles da aula: **especificidade + exemplo + formato de saída**.

```text
Contexto: vou construir um quiz de revisão dos temas da Especialização em IA da PDA
(fundamentos, contexto, skills, mcp, engenharia, testes). Node 22, JavaScript ES modules,
sem framework.

Tarefa: crie só o esqueleto funcional, nada além disso:
1. data/perguntas.json com 10 perguntas reais dos temas acima.
2. src/quiz.js com funções puras: validarPergunta, carregarBanco, montarQuiz.
3. src/server.js com node:http servindo a página e GET /api/quiz?quantidade=N.
4. public/index.html que mostra o quiz.
5. tests/quiz.test.js com node:test.

Exemplo de uma pergunta no formato que eu quero:
{ "id": "fund-01", "tema": "fundamentos",
  "enunciado": "O que um LLM faz a cada passo da geração?",
  "alternativas": ["...", "...", "...", "..."], "correta": 1,
  "explicacao": "frase curta explicando a certa" }

Regras: exatamente 4 alternativas; a resposta certa e a explicação NUNCA vão para o
navegador; nenhuma dependência npm.

Formato da resposta: primeiro a árvore de arquivos, depois cada arquivo completo.
Não rode nada sem eu pedir.
```

## O que eu ajustei ou rejeitei do que o agente propôs

- **Rejeitei o Express.** A primeira ideia foi usar Express para o servidor. Para 2 rotas,
  `node:http` resolve e o projeto fica sem dependência nenhuma nesta fase.
- **Rejeitei mandar `correta` junto com a pergunta** e "esconder no front". Quem abre o
  DevTools veria a resposta. Criei `semResposta()` para cortar o campo no servidor, e um
  teste que garante isso.
- **Troquei `innerHTML` por `textContent`** na página: o texto das perguntas vem de um
  arquivo que outras pessoas podem editar, então não pode virar HTML.
- **Mantive** `validarPergunta()` recusando o banco inteiro se uma pergunta estiver
  errada: é melhor o servidor nem subir do que mostrar uma pergunta quebrada.

## Como rodar do zero

```bash
npm install   # nesta fase não instala nada, mas é o comando do projeto
npm test
npm start     # http://localhost:3000
```
