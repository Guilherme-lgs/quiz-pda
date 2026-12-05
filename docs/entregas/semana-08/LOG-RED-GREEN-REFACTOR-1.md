# LOG-RED-GREEN-REFACTOR-1 — Cenário 1: quiz só de um tema

## Cenário

```gherkin
Cenário 1: Aluno pede um quiz só de um tema
  Dado um banco com 2 perguntas do tema "mcp" e 10 de outros temas
  Quando o aluno pede um quiz de 2 perguntas do tema "mcp"
  Então ele recebe 2 perguntas
  E todas são do tema "mcp"
  E nenhuma traz a resposta certa
```

## RED — o teste que ainda não passa

**Commit do teste (só o teste e o arquivo de cenários, nada de `src/`):**

```
c4aa4fc test: red — cenário 1, quiz só de um tema (falha, esperado)
```

**Saída do `npm test`:**

```
not ok 1 - Cenário 1: aluno pede um quiz só de um tema e recebe só perguntas daquele tema, sem a resposta
  ---
  duration_ms: 1.469695
  type: 'test'
  location: '/home/claude/quiz-pda/tests/bdd-quiz.test.js:9:1'
  failureType: 'testCodeFailure'
  error: 'temas recebidos: fundamentos,contexto'
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected: true
  actual: false
  operator: '=='
  stack: |-
    TestContext.<anonymous> (file:///home/claude/quiz-pda/tests/bdd-quiz.test.js:12:10)
    Test.runInAsyncScope (node:async_hooks:214:14)
    Test.run (node:internal/test_runner/test:1047:25)
    Test.start (node:internal/test_runner/test:944:17)
    startSubtestAfterBootstrap (node:internal/test_runner/harness:296:17)
  ...
# tests 14
# pass 13
# fail 1
```

**Por que esperávamos que falhasse assim:** `montarQuiz` ainda ignorava a opção `tema` e
sorteava do banco inteiro. O teste falhou exatamente no comportamento do cenário: vieram
perguntas de `fundamentos` e `contexto` num quiz pedido só de `mcp`.

## GREEN — o menor código que faz passar

```
6e0c08d feat: green — montarQuiz filtra por tema (cenário 1 passa)
```

```
ok 1 - Cenário 1: aluno pede um quiz só de um tema e recebe só perguntas daquele tema, sem a resposta
# tests 14
# pass 14
# fail 0
```

**O que implementei e por que é o mínimo:** uma linha que filtra `banco` por `tema`
antes de sortear. Não acrescentei validação de tema inexistente nem limite de quantidade:
o cenário não pede (o limite virou o cenário 3).

## REFACTOR

Não houve: a mudança tinha uma linha e já estava legível.

## Verificação de ordem

`git log --oneline -- tests/bdd-quiz.test.js src/quiz.js` (mais novo em cima):

```
8a01992 feat: green — montarQuiz recusa quantidade maior que o tema (cenário 3 passa)
88ac1c9 test: red — cenário 3, pedir mais perguntas do que o tema tem (falha, esperado)
b5c1a93 refactor: corrigir() busca por Map e recusa id desconhecido com mensagem clara
2443c5a feat: green — corrigir() calcula nota e correção (cenário 2 passa)
8866c69 test: red — cenário 2, correção e nota (falha, esperado)
6e0c08d feat: green — montarQuiz filtra por tema (cenário 1 passa)
c4aa4fc test: red — cenário 1, quiz só de um tema (falha, esperado)
```

`c4aa4fc` (red) aparece abaixo, ou seja, antes de `6e0c08d` (green).
