# Referência da skill nova-pergunta-quiz

Este arquivo só entra no contexto quando a skill está em uso (progressive disclosure).
O `SKILL.md` diz quando disparar e os passos; aqui ficam o formato exato e as regras de
qualidade, que são longos e só importam na hora de escrever.

## Formato exato de uma pergunta

```json
{
  "id": "<prefixo-do-tema>-<número de 2 dígitos>",
  "tema": "fundamentos | contexto | skills | mcp | engenharia | testes",
  "enunciado": "pergunta completa, terminando com ?",
  "alternativas": ["A", "B", "C", "D"],
  "correta": 0,
  "explicacao": "1 ou 2 frases dizendo por que a certa está certa"
}
```

Prefixos de id: `fund`, `ctx`, `skill`, `mcp`, `eng`, `test`. Use o próximo número livre
do tema (se existe `mcp-02`, a nova é `mcp-03`).

## Regras que o validador confere (`src/quiz.js` → `validarPergunta`)

- `tema` precisa ser um dos 6 da lista.
- `enunciado` e `explicacao` com pelo menos 10 caracteres.
- Exatamente 4 alternativas, nenhuma vazia, nenhuma repetida (ignora maiúsculas).
- `correta` é um inteiro de 0 a 3.
- `id` não pode repetir.

## Regras de qualidade que o validador NÃO confere (quem confere é você)

1. **Uma só alternativa certa.** Se dá para defender duas, reescreva.
2. **Distratores plausíveis.** As erradas devem ser erros que um aluno de verdade
   cometeria (ex.: "insistir na mesma sessão" para context rot), não piadas.
3. **Varie a posição da certa.** Não deixe sempre `correta: 1`. Olhe as últimas 3 do
   banco e escolha uma posição diferente.
4. **Sem "todas as anteriores" / "nenhuma das anteriores".**
5. **Alternativas com tamanho parecido.** A certa não pode ser a única longa e detalhada.
6. **Pergunta de decisão, não de definição.** Prefira "o que você faz quando..." a
   "o que significa a sigla...".
7. **Português simples**, sem jargão que não foi visto no curso.

## Exemplo bom

```json
{
  "id": "skill-02",
  "tema": "skills",
  "enunciado": "Uma skill tem um SKILL.md curto e um reference.md longo. Quando o reference.md entra no contexto do agente?",
  "alternativas": [
    "Em toda sessão, junto com o CLAUDE.md",
    "Só quando a skill dispara e o agente decide ler o arquivo",
    "Nunca, ele serve só para humanos lerem",
    "Só quando o usuário digita o nome do arquivo"
  ],
  "correta": 1,
  "explicacao": "Progressive disclosure: o agente carrega o material detalhado só quando precisa dele."
}
```

## Exemplo ruim (e por quê)

```json
{
  "id": "skill-03",
  "tema": "skills",
  "enunciado": "O que é uma skill?",
  "alternativas": ["Uma coisa", "Um arquivo de instruções que o agente carrega sob demanda quando a tarefa pede", "Nada", "Todas as anteriores"],
  "correta": 1,
  "explicacao": "É isso."
}
```

- Pergunta de definição, não de decisão.
- Distratores absurdos ("Nada", "Uma coisa") e "Todas as anteriores".
- A certa é a única longa: dá para acertar sem saber.
- A explicação não explica nada.
