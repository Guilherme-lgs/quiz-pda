# Quiz PDA

## O que é este projeto

Um quiz de revisão dos temas da Especialização em IA da PDA (fundamentos, contexto,
skills, MCP, engenharia e testes), conectado ao Claude. É para os alunos da turma
revisarem o conteúdo em poucos minutos.

## Stack

- Node.js 22, JavaScript com módulos ES (`import`/`export`), tipos via JSDoc
- Servidor com `node:http` (sem framework); página em `public/index.html` (HTML + JS puro)
- Regras do quiz em `src/quiz.js`; banco de perguntas em `data/perguntas.json`
- Testes com `node:test` em `tests/`

## Comandos

- Instalar: `npm install`
- Rodar: `npm start` (abre em http://localhost:3000)
- Testar: `npm test` (mede cobertura e falha abaixo de 80% das linhas)
- Conferir tudo antes de commitar: `npm run verify` (lint + typecheck + build + test)

## Regras

- Os arquivos de teste são a especificação. Nunca edite um teste para ele passar.
- Rode `npm test` antes de dizer que terminou. "Deve funcionar" não vale.
- Não adicione dependência nova sem me perguntar antes e sem conferir com `npm view <pacote>`.
- A resposta certa (`correta`) e a `explicacao` nunca vão para o navegador antes da correção.
- Toda pergunta nova passa por `validarPergunta()`; não relaxe a regra para uma pergunta caber.
- Texto que vem de fora (banco, usuário, modelo) é mostrado com `textContent`, nunca `innerHTML`.

## Como eu quero trabalhar com você

- Antes de criar ou mudar arquivos, mostre o plano e espere eu confirmar.
- Mudanças pequenas, uma tarefa por vez, com commit pequeno.
- Explique o que mudou em português, em poucas linhas.
- Se não tiver certeza sobre uma API ou lib, diga em vez de inventar.
- Exceção à regra acima: o gerador de perguntas (`/api/gerar-pergunta`) é ferramenta de
  autoria e mostra a certa de propósito; a pergunta gerada não entra no banco sozinha.
- Rotas que chamam a API da Anthropic passam pelo limite de `src/limite.js`. Não remova.
