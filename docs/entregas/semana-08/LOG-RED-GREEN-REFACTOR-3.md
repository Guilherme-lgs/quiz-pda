# LOG-RED-GREEN-REFACTOR-3 — Cenário 3 (limite): mais perguntas do que o tema tem

## Cenário

```gherkin
Cenário 3 (limite): Aluno pede mais perguntas do que o tema tem
  Dado um banco com 2 perguntas do tema "testes"
  Quando o aluno pede um quiz de 5 perguntas do tema "testes"
  Então o pedido é recusado com a mensagem "o tema testes só tem 2 perguntas"
  E nenhum quiz é montado
```

## RED

```
88ac1c9 test: red — cenário 3, pedir mais perguntas do que o tema tem (falha, esperado)
```

```
not ok 3 - Cenário 3 (limite): aluno pede mais perguntas do que o tema tem e o pedido é recusado
  ---
  duration_ms: 0.51146
  type: 'test'
  location: '/home/claude/quiz-pda/tests/bdd-quiz.test.js:30:1'
  failureType: 'testCodeFailure'
  error: 'Missing expected exception.'
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected:
    message: 'o tema testes só tem 2 perguntas'
  operator: 'throws'
# tests 16
# pass 15
# fail 1
```

**Por que esperávamos que falhasse assim:** `montarQuiz` devolvia silenciosamente só as 2
perguntas que existiam. O aluno pedia 5 e recebia 2 sem saber por quê.

## GREEN

```
8a01992 feat: green — montarQuiz recusa quantidade maior que o tema (cenário 3 passa)
```

```
ok 3 - Cenário 3 (limite): aluno pede mais perguntas do que o tema tem e o pedido é recusado
# tests 16
# pass 16
# fail 0
```

**O que implementei:** depois do filtro por tema, se `quantidade > candidatas.length`,
lança `o tema X só tem N perguntas`. Só vale quando há tema: sem tema, pedir mais que o
banco inteiro continua devolvendo o que existe (o cenário não fala desse caso).

## REFACTOR

Não houve.

## Verificação de ordem

```
8a01992 feat: green — montarQuiz recusa quantidade maior que o tema (cenário 3 passa)
88ac1c9 test: red — cenário 3, pedir mais perguntas do que o tema tem (falha, esperado)
b5c1a93 refactor: corrigir() busca por Map e recusa id desconhecido com mensagem clara
2443c5a feat: green — corrigir() calcula nota e correção (cenário 2 passa)
8866c69 test: red — cenário 2, correção e nota (falha, esperado)
6e0c08d feat: green — montarQuiz filtra por tema (cenário 1 passa)
c4aa4fc test: red — cenário 1, quiz só de um tema (falha, esperado)
```

`88ac1c9` (red) aparece antes de `8a01992` (green).
