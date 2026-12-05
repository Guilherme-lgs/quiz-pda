---
name: nova-pergunta-quiz
description: Cria perguntas novas de múltipla escolha para o banco do Quiz PDA (data/perguntas.json) a partir de um tema do curso ou de um material de aula colado pelo usuário, e valida o banco depois. Use quando o usuário pedir para adicionar, criar ou gerar perguntas, questões ou itens do quiz sobre um tema da especialização (fundamentos, contexto, skills, mcp, engenharia, testes).
allowed-tools: Read, Edit, Bash(npm run validar-banco)
---

# Nova pergunta para o Quiz PDA

## O que ela faz

Recebe um tema do curso (ou um trecho de material de aula) e acrescenta de 1 a 3 perguntas
novas em `data/perguntas.json`, no formato exato do banco. Depois roda
`npm run validar-banco` e só termina se o banco continuar válido.

## Quando dispara (e quando não deveria)

- **Deve disparar:** "cria 2 perguntas sobre MCP para o quiz", "adiciona uma questão
  sobre context rot no banco".
- **Não deve disparar:** "responde essa pergunta do quiz pra mim", "por que a pergunta
  mcp-02 está certa?" (isso é explicar, não criar pergunta), "muda a cor da página".

## Passos

1. Leia `data/perguntas.json` para ver os ids e enunciados que já existem. Não repita
   assunto que já está lá com outras palavras.
2. Escreva as perguntas seguindo o formato e as regras de qualidade de
   [reference.md](reference.md). Leia o reference.md antes de escrever.
3. Acrescente no fim da lista com `Edit`. Não mexa nas perguntas que já existem.
4. Rode `npm run validar-banco`. Se der erro, corrija a pergunta nova (nunca o
   validador, nunca as antigas) e rode de novo.
5. Responda com: os ids criados, o enunciado de cada um e a saída do validador.

Se o usuário não disser o tema, pergunte. Não invente um tema.

## Exemplo de invocação

```text
> cria uma pergunta sobre progressive disclosure para o quiz

Criada skill-02 (tema: skills): "Uma skill tem um SKILL.md curto e um reference.md
longo. Quando o reference.md entra no contexto?"
npm run validar-banco -> OK: 11 perguntas válidas.
```
