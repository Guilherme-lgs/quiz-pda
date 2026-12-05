# Quiz PDA

Quiz de revisão dos temas da Especialização em IA da PDA, conectado ao Claude.

## O problema

Durante a especialização, o conteúdo de cada semana se acumula rápido e é fácil chegar
na aula seguinte sem lembrar o que foi visto. Hoje não existe um jeito rápido de o aluno
testar se entendeu os conceitos antes de seguir em frente. Este projeto é um quiz curto,
de poucos minutos, com perguntas sobre os temas do curso, que mostra na hora o que a
pessoa acertou e o que precisa rever. Ele ajuda o aluno a chegar mais preparado nas aulas
e ajuda a facilitadora a ver quais temas a turma ainda não fixou.

## Como rodar

Precisa de Node.js 22 ou mais novo.

```bash
npm install
npm test      # roda os testes (com cobertura mínima)
npm run verify  # lint + typecheck + build + test, o mesmo que o CI roda
npm start     # abre o quiz em http://localhost:3000
```

## Estrutura

```text
data/perguntas.json   banco de perguntas (cada uma com 4 alternativas)
src/quiz.js           regras do quiz: validar pergunta, carregar banco, montar quiz
src/server.js         servidor HTTP (node:http) com a página e a API
src/assistente.js     tutor (streaming + tool) e gerador de perguntas (structured output)
src/loop.js           loop determinístico: valida a saída do modelo, tenta de novo ou desiste
evals/                5 casos de eval e o runner (npm run evals)
mcp/                  MCP server (stdio) com a tool buscar_perguntas
scripts/              validar-banco, chamar-mcp (cliente MCP de teste)
public/index.html     página do quiz
tests/                testes (node:test)
.github/workflows/     CI (lint, typecheck, build, test, dependency check)
docs/entregas/        explicação de cada atividade da especialização
CLAUDE.md             instruções para o agente (Claude Code)
```

## Entregas da especialização

| Semana | O que foi feito | Explicação |
|---|---|---|
| 2 | Esqueleto, `CLAUDE.md`, prompt específico | [semana-02.md](docs/entregas/semana-02.md) |
| 3 | Skill `nova-pergunta-quiz` com progressive disclosure | [semana-03.md](docs/entregas/semana-03.md) |
| 4 | MCP server `quiz-pda` + red team de prompt injection | [semana-04/](docs/entregas/semana-04/README.md) |
| 8 | CI com 5 sensores, cobertura mínima, BDD em red/green | [semana-08/](docs/entregas/semana-08/README.md) |
| 9 | Revisão do PR `feat/tutor-ia`: humano antes, 2 subagentes depois | [semana-09/](docs/entregas/semana-09/README.md) |
| 11 | Tutor com streaming + tool, gerador com structured output, evals, Render | [semana-11/](docs/entregas/semana-11/README.md) |
