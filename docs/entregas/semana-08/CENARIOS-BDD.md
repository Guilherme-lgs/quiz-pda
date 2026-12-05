# Cenários BDD do Quiz PDA

Os 3 cenários que viraram teste automatizado na Semana 8 (arquivo `tests/bdd-quiz.test.js`).
O nome de cada teste é a frase do cenário.

```gherkin
Funcionalidade: Quiz de revisão por tema

  Cenário 1: Aluno pede um quiz só de um tema
    Dado um banco com 2 perguntas do tema "mcp" e 10 de outros temas
    Quando o aluno pede um quiz de 2 perguntas do tema "mcp"
    Então ele recebe 2 perguntas
    E todas são do tema "mcp"
    E nenhuma traz a resposta certa

  Cenário 2: Aluno envia as respostas e recebe a nota
    Dado um quiz com as perguntas "fund-01", "fund-02" e "ctx-01"
    Quando o aluno responde certo "fund-01" e "fund-02" e erra "ctx-01"
    Então a nota é 6.7 (2 de 3 acertos, de 0 a 10, com 1 casa decimal)
    E a correção de "ctx-01" mostra a alternativa certa e a explicação

  Cenário 3 (limite): Aluno pede mais perguntas do que o tema tem
    Dado um banco com 2 perguntas do tema "testes"
    Quando o aluno pede um quiz de 5 perguntas do tema "testes"
    Então o pedido é recusado com a mensagem "o tema testes só tem 2 perguntas"
    E nenhum quiz é montado
```
