# Teste que não prova nada — encontrado no meu repositório

**Padrão:** nº 2 do `starter/` — **o assert que sempre passa**.

## Onde estava

`tests/quiz.test.js`, desde o esqueleto da semana 2 (gerado pelo agente e aceito sem eu
perceber):

```js
test("validarPergunta recusa alternativas repetidas", () => {
  const resultado = validarPergunta({ ...valida, alternativas: ["A", "a", "B", "C"] });
  assert.equal(typeof resultado, "object");
});
```

O nome promete "recusa alternativas repetidas", mas o assert só confere que a função
devolveu um objeto. `{ ok: true }` também é objeto. O teste passa com a regra funcionando
e passa com a regra apagada.

## Prova de que ele não detectava a quebra

Apaguei de propósito a linha da regra em `src/quiz.js`:

```js
// QUEBRADO DE PROPÓSITO: if (new Set(normalizadas).size !== 4) return { ok: false, motivo: "alternativas repetidas" };
```

e rodei `node --test tests/quiz.test.js`:

```
ok 3 - validarPergunta recusa alternativas repetidas
# pass 5
# fail 0
```

Verde com a regra quebrada.

## Correção

```js
assert.deepEqual(resultado, { ok: false, motivo: "alternativas repetidas" });
```

**Com a implementação ainda quebrada**, o teste corrigido agora falha:

```
not ok 3 - validarPergunta recusa alternativas repetidas
# pass 4
# fail 1
```

**Com a implementação restaurada**, tudo verde (`npm test`):

```
# tests 16
# pass 16
# fail 0
```

Commit: `6dc9515 test: corrige teste que não provava nada (alternativas repetidas)`.

## Por que isso importa

Esse teste dava uma falsa sensação de segurança justamente na regra que protege o banco
contra pergunta ruim gerada por IA (a skill da semana 3 escreve perguntas). Se um dia
alguém "simplificasse" o validador, nenhum sensor avisaria.
