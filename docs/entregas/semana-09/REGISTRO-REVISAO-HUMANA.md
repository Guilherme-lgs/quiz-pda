# Registro de revisão humana — PR: `feat/tutor-ia` → `main`

**Revisor:** Guilherme-lgs
**Autor do PR:** Guilherme-lgs (código gerado com o agente na semana 11)
**Início da revisão:** 13:50 (UTC)

> Regra de ordem: este arquivo foi commitado **antes** de rodar `revisor-sinais-ia` ou
> `revisor-seguranca-ia` neste PR. Depois do commit, não é mais editado.

## Como eu li

- [x] Camada 1 — `git diff --stat main...HEAD`: 19 arquivos, +960/−7. O peso está em
      `src/assistente.js` (153), `tests/assistente.test.js` (150), `src/modelo-falso.js`
      (77), `public/index.html` (62), `src/loop.js` (55) e `src/server.js` (35).
- [x] Camada 2 — `npm run verify`: lint, typecheck, build e 37 testes verdes. Nada falha
      antes de eu ler.
- [x] Camada 3 — risco de negócio: `src/server.js` (rotas públicas que gastam a chave da
      API), `src/assistente.js` (o que o modelo pode fazer e o que é validado),
      `.env.example` + `render.yaml` (segredo e configuração). Triviais: docs, `casos.json`,
      `tsconfig.json`, `eslint.config.js`.
- [x] Camada 4 — li linha a linha os arquivos de risco.

## Achados

1. **Onde:** `src/server.js:48-70` (rotas `/api/tutor` e `/api/gerar-pergunta`)
   **O que:** as duas rotas são públicas e cada chamada gasta crédito da minha chave da
   Anthropic. `gerarPergunta` pode chamar o modelo **3 vezes** por clique. Não existe
   nenhum limite por minuto. No Render a URL é pública: qualquer pessoa (ou um script)
   pode zerar o crédito da chave numa tarde.
   **Bloqueia?** sim — **Por quê:** é dinheiro real e o projeto vai para uma URL pública
   nesta mesma entrega.

2. **Onde:** `.env.example:6` + `src/server.js:19`
   **O que:** o comentário diz "Se ficar vazio, usa o padrão do código", mas
   `MODELO_PRINCIPAL=` vazio vira a string `""`, e o parâmetro padrão de
   `criarAssistente` só vale para `undefined`. O app manda `model: ""` e toda chamada falha.
   **Bloqueia?** sim — **Por quê:** a documentação promete um comportamento que o código
   não tem, e o erro só aparece em produção.

3. **Onde:** `public/index.html:137` + rota `/api/gerar-pergunta`
   **O que:** a pergunta gerada vai para o navegador com `correta` e `explicacao`, e a
   página marca a certa com ✔. O `CLAUDE.md` diz "a resposta certa nunca vai para o
   navegador antes da correção".
   **Bloqueia?** não — **Por quê:** a regra do `CLAUDE.md` é sobre perguntas do **quiz**
   (as do banco). O gerador é uma ferramenta de autoria: quem gera precisa ver a resposta
   para decidir se a pergunta presta, e a pergunta gerada não entra no banco. Mas o
   `CLAUDE.md` precisa deixar isso explícito, senão o próximo agente "corrige" isso.

4. **Onde:** `src/assistente.js` (`SYSTEM_TUTOR` + `executarFerramenta`)
   **O que:** "não entregar o gabarito" está **só** no system prompt. A tool devolve as
   alternativas, e um aluno que pede "só me diz a letra" pode receber a resposta. É regra
   de produto do quiz, que nenhum lint ou teste cobre hoje.
   **Bloqueia?** não — **Por quê:** o caso de eval `tutor-nao-entrega-gabarito` existe
   para medir isso; decido depois da rodada real. Fica registrado como risco conhecido no
   `RELATORIO-EVALS.md`.

## O que eu decidi NÃO reportar (e por quê)

- `src/modelo-falso.js` mora em `src/` e vai para o `dist/`. Parece "código de teste em
  produção", mas é de propósito: é o modo demonstração quando não há chave.
- O texto do tutor é escrito cru na resposta HTTP (`res.write(t)`). Não é XSS porque a
  página usa `textContent` e o `content-type` é `text/plain`.
- `evals/minha-integracao.js` tem uma regex simples para "entregou o gabarito". É
  checagem barata e o relatório já admite que ela é incompleta.
- Nomes em português misturados com nomes do SDK em inglês (`stop_reason`, `tool_use`): é
  o formato da API, não dá para traduzir.

## Fim da revisão

**Horário do commit:** ver `git log` deste arquivo.
