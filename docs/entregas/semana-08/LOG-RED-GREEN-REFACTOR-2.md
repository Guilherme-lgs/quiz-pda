# LOG-RED-GREEN-REFACTOR-2 — Cenário 2: correção e nota

## Cenário

```gherkin
Cenário 2: Aluno envia as respostas e recebe a nota
  Dado um quiz com as perguntas "fund-01", "fund-02" e "ctx-01"
  Quando o aluno responde certo "fund-01" e "fund-02" e erra "ctx-01"
  Então a nota é 6.7 (2 de 3 acertos, de 0 a 10, com 1 casa decimal)
  E a correção de "ctx-01" mostra a alternativa certa e a explicação
```

## RED

```
8866c69 test: red — cenário 2, correção e nota (falha, esperado)
```

```
# SyntaxError: The requested module '../src/quiz.js' does not provide an export named 'corrigir'
not ok 1 - tests/bdd-quiz.test.js
# tests 14
# pass 13
# fail 1
```

**Por que esperávamos que falhasse assim:** a função `corrigir` não existia. O arquivo de
teste nem carrega, então o Node marca o arquivo inteiro como falho.

## GREEN

```
2443c5a feat: green — corrigir() calcula nota e correção (cenário 2 passa)
```

```
ok 1 - Cenário 1: aluno pede um quiz só de um tema e recebe só perguntas daquele tema, sem a resposta
ok 2 - Cenário 2: aluno envia as respostas e recebe a nota de 0 a 10 com a correção de cada pergunta
# tests 15
# pass 15
# fail 0
```

**O que implementei:** `corrigir(banco, respostas)` percorre as respostas, compara com
`correta`, conta acertos e calcula `Math.round(acertos / total * 100) / 10`
(2/3 → 6.7). Devolve `detalhes` com `correta` e `explicacao` de cada pergunta.

## REFACTOR

```
b5c1a93 refactor: corrigir() busca por Map e recusa id desconhecido com mensagem clara
```

**O que mudou:** a busca `banco.find` dentro do `map` virou um `Map` por id (uma passada
só no banco), e um id que não existe passou a gerar o erro "pergunta desconhecida: X" em
vez de um `TypeError` sem sentido. O comportamento do cenário é o mesmo.

**Confirmação:** `npm test` depois do refactor:

```
# tests 15
# pass 15
# fail 0
```

- [x] sim, continua verde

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

`8866c69` (red) → `2443c5a` (green) → `b5c1a93` (refactor), de baixo para cima.
