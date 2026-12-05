# Semana 3 — AGENTS.md e skills

## O que foi entregue (faixa completa)

| Item pedido | Onde está |
|---|---|
| Skill própria com `name`, `description` e `allowed-tools` restrito | [`.claude/skills/nova-pergunta-quiz/SKILL.md`](../../.claude/skills/nova-pergunta-quiz/SKILL.md) |
| Progressive disclosure (`reference.md` separado) | [`.claude/skills/nova-pergunta-quiz/reference.md`](../../.claude/skills/nova-pergunta-quiz/reference.md) |
| Skill publicada no GitHub com README curto | [`.claude/skills/nova-pergunta-quiz/README.md`](../../.claude/skills/nova-pergunta-quiz/README.md) |
| Skill usada numa tarefa real | commit `feat(quiz): 2 perguntas novas criadas com a skill` (perguntas `skill-02` e `test-02`) |

## Decisões

- **`allowed-tools: Read, Edit, Bash(npm run validar-banco)`.** A skill só precisa ler o
  banco, editar o banco e rodar o validador. Não tem `Write` (não cria arquivo novo) nem
  `Bash` liberado (só aquele comando exato).
- **O que ficou no `SKILL.md`:** gatilho, exemplo que dispara e que não dispara, e os 5
  passos. É o que o agente precisa para decidir *se* usa a skill.
- **O que foi para o `reference.md`:** formato JSON completo, prefixos de id, as regras
  que o validador confere, as 7 regras de qualidade que ele não confere e os exemplos bom
  e ruim. Isso só importa *na hora* de escrever a pergunta.
- **Por que a skill roda o validador em vez de confiar no agente:** o formato é conferido
  por código (`npm run validar-banco`), não pela boa vontade do modelo.

## Como testar que ela dispara

Dentro da pasta do projeto, abra o Claude Code e peça:

```text
cria uma pergunta sobre temperatura para o quiz
```

O agente deve carregar a skill `nova-pergunta-quiz`, ler o `reference.md`, editar
`data/perguntas.json` e mostrar a saída de `npm run validar-banco`. Tire um print disso
para guardar como prova.

## Parágrafo para o dono do negócio

Quando a gente pede para uma IA criar perguntas de quiz, ela às vezes entrega pergunta
com duas respostas certas, alternativa repetida ou a resposta certa sempre na mesma
posição. A correção não foi "pedir com mais cuidado" toda vez: foi deixar escrito, de uma
vez, como uma boa pergunta deve ser, e fazer o sistema conferir o resultado sozinho antes
de aceitar. Essas instruções detalhadas só são carregadas quando alguém pede uma pergunta
nova, e não o tempo todo. Isso deixa as perguntas mais confiáveis e o assistente mais
barato de usar.
