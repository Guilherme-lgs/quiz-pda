# Semana 9 — Code review com subagentes

| Item pedido | Onde está |
|---|---|
| Os dois subagentes no projeto | [`.claude/agents/revisor-sinais-ia.md`](../../../.claude/agents/revisor-sinais-ia.md) e [`revisor-seguranca-ia.md`](../../../.claude/agents/revisor-seguranca-ia.md) |
| Checklist da semana 5 na raiz | [`checklist-sinais-codigo-ia.md`](../../../checklist-sinais-codigo-ia.md) |
| PR revisado | `feat/tutor-ia` → `main` (a feature da semana 11) |
| Registro humano, commitado ANTES | [REGISTRO-REVISAO-HUMANA.md](REGISTRO-REVISAO-HUMANA.md) |
| Saída dos subagentes, commitada DEPOIS | [REGISTRO-SUBAGENTE.md](REGISTRO-SUBAGENTE.md) |
| Comparação priorizada | [REGISTRO-COMPARACAO.csv](REGISTRO-COMPARACAO.csv) |
| Correção dos achados que bloqueiam (faixa completa) | commit `fix: corrige os achados que bloqueiam o PR feat/tutor-ia` no mesmo PR |

## Prova de ordem

```
$ git log --format="%h %ad %s" --date=format:%H:%M:%S -- docs/entregas/semana-09/
4a0b9bb 13:56:37 review: saída dos subagentes revisor-sinais-ia e revisor-seguranca-ia no PR feat/tutor-ia
6e27b5b 13:54:48 review: registro da revisão humana do PR feat/tutor-ia (antes dos subagentes)
```

## O que a comparação mostrou

- **Só o humano achou** A1 (custo da API em rota pública), A2 (variável vazia), A3 e A4.
  Os quatro dependem de saber como o produto é usado: que a URL vai ser pública, que a
  chave é paga, que o gerador é ferramenta de autoria. Nenhum está nas categorias dos
  subagentes.
- **Só os subagentes acharam** A5 (erro mascarado no loop: eu li o `catch` e achei
  "normal"), A6 (a `explicacao` fora do filtro) e A14 (mensagem crua da API indo para o
  navegador). O A5 e o A14 eu deixei passar porque confiei no loop do starter do curso.
- **Os dois concordaram** que a saída do modelo vai para a página com `textContent`:
  nenhum achado de output handling.

## Como rodar os subagentes no seu Claude Code

Na branch do PR: `@agent-revisor-sinais-ia revise o diff main...HEAD` e
`@agent-revisor-seguranca-ia revise o diff main...HEAD`.

## Evidência para o formulário (link do comentário no PR)

O script `publicar.sh` abre o PR `feat/tutor-ia` e posta o `REGISTRO-SUBAGENTE.md` como
comentário. O link do comentário aparece no terminal no fim do script (ou: abra o PR,
clique nos `...` do comentário → **Copy link**).

## Parágrafo para o dono do negócio

Antes de qualquer mudança no quiz entrar no ar, dois assistentes automáticos olham o
código: um procura más práticas conhecidas de programação, o outro procura brechas de
segurança já catalogadas. Eles são úteis: nesta revisão acharam um erro que eu tinha
deixado passar. Mas nenhum dos dois sabe que o site vai ficar aberto na internet e que
cada pergunta ao tutor custa dinheiro da nossa conta de IA. Por isso nenhum percebeu que
qualquer pessoa poderia gastar todo o crédito numa tarde. Isso está na cabeça de quem
conhece o produto, então uma pessoa continua revisando antes de publicar.

## Qual subagente vai me poupar mais tempo

O `revisor-sinais-ia`. No meu projeto quase todo o código de IA nasce do agente, e o
padrão que ele pegou ("tenta de novo e segue o baile") é exatamente o que o agente escreve
quando não sabe tratar um erro. Na `description` eu acrescentaria: "use sempre que o diff
tocar `src/loop.js`, `src/assistente.js` ou qualquer `catch` perto de chamada de API".
