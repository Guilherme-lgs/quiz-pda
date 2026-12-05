# Semana 8 — Verificadores (faixa completa)

| Item pedido | Onde está |
|---|---|
| 4 scripts `lint`, `typecheck`, `build`, `test` (+ `verify`) | [`package.json`](../../../package.json) |
| Cobertura mínima bloqueando | `npm test` falha abaixo de 80% das linhas ou 70% dos ramos |
| Workflow de CI | [`.github/workflows/ci.yml`](../../../.github/workflows/ci.yml) |
| `npm audit` local e no CI + `dependency-review-action` | jobs `dependency-audit` e `dependency-review` do CI |
| Branch protection exigindo os checks | configurada pelo script `publicar.sh` (ver abaixo) |
| 3 cenários BDD virados em teste | [CENARIOS-BDD.md](CENARIOS-BDD.md) → [`tests/bdd-quiz.test.js`](../../../tests/bdd-quiz.test.js) |
| 3 logs red/green/refactor | [1](LOG-RED-GREEN-REFACTOR-1.md), [2](LOG-RED-GREEN-REFACTOR-2.md), [3](LOG-RED-GREEN-REFACTOR-3.md) |
| Teste que não prova nada, achado e corrigido | [TESTE-QUE-NAO-PROVA-NADA.md](TESTE-QUE-NAO-PROVA-NADA.md) |

## O que cada sensor faz aqui

| Sensor | Comando | O que pega |
|---|---|---|
| Lint | `eslint .` | variável não usada, `==` em vez de `===`, caractere invisível no código |
| Type check | `tsc -p tsconfig.json` (JS com `checkJs`) | chamar função com tipo errado, propriedade que não existe |
| Build | `node scripts/build.js` | banco de perguntas inválido (o build falha e nada vai para `dist/`) |
| Test | `node --test` com cobertura | comportamento dos cenários + cobertura mínima |
| Dependency check | `npm audit --audit-level=high` e `dependency-review-action` | dependência com vulnerabilidade alta ou crítica |

O "build" valida o banco porque, num projeto sem bundler, o que pode quebrar em produção
é o banco: o servidor se recusa a subir se uma pergunta for inválida.

## Prints que você precisa tirar (o script já prepara tudo)

1. **Aba Actions** com o CI rodando verde na `main`.
2. **Settings → Branches** mostrando a regra da `main` com os checks obrigatórios.
3. **PR quebrado de propósito:** o script `publicar.sh` cria a branch `demo/ci-quebrado`
   (um teste que falha) e abre um PR. Tire print do PR com o check vermelho e o botão de
   merge bloqueado. Depois feche o PR sem mesclar.

## Parágrafo para o dono do negócio

Configuramos o sistema para que nenhuma mudança no quiz vá para o ar sem passar por
checagens automáticas: o código segue o padrão combinado, não tem erro de tipo escondido,
o banco de perguntas está correto e os comportamentos que já garantimos continuam
funcionando (por exemplo, "o aluno nunca recebe a resposta certa antes de responder").
Se qualquer checagem falhar, o GitHub bloqueia a publicação até alguém corrigir. Não é um
lembrete, é uma trava. Assim, mesmo que um assistente de IA escreva uma mudança errada, ela
não chega aos alunos sozinha.

## Qual sensor vai me salvar mais vezes

O **teste com cobertura mínima**. No meu domínio, o erro mais caro é silencioso: o quiz
continua abrindo, mas corrige errado ou mostra a resposta antes da hora. Lint e type check
não veem isso; só um teste que descreve o comportamento vê. A cobertura mínima garante que
o agente não adiciona uma regra nova sem teste junto.
