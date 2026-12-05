// Um "cliente Anthropic" de mentira, com a mesma forma do SDK (messages.stream e messages.create).
// Serve para: (1) os testes, que precisam de respostas previsíveis;
//             (2) o modo demonstração, quando não existe ANTHROPIC_API_KEY.
// Nunca é usado quando a chave existe.

/**
 * @param {{ streams?: any[], creates?: any[] }} roteiro - respostas em ordem; a última se repete
 */
export function criarModeloFalso({ streams = [], creates = [] } = {}) {
  let iStream = 0;
  let iCreate = 0;
  const chamadas = { stream: /** @type {any[]} */ ([]), create: /** @type {any[]} */ ([]) };

  return {
    chamadas,
    messages: {
      /** @param {any} params */
      stream(params) {
        chamadas.stream.push(params);
        const msg = streams[Math.min(iStream++, streams.length - 1)];
        /** @type {(t: string) => void} */
        let aoTexto = () => {};
        return {
          on(/** @type {string} */ evento, /** @type {(t: string) => void} */ fn) {
            if (evento === "text") aoTexto = fn;
            return this;
          },
          async finalMessage() {
            for (const b of msg.content) if (b.type === "text") for (const pedaco of b.text.split(/(?<= )/)) aoTexto(pedaco);
            return msg;
          },
        };
      },
      /** @param {any} params */
      async create(params) {
        chamadas.create.push(params);
        const r = creates[Math.min(iCreate++, creates.length - 1)];
        if (r instanceof Error) throw r;
        return { content: [{ type: "text", text: typeof r === "string" ? r : JSON.stringify(r) }] };
      },
    },
  };
}

/** Roteiro do modo demonstração (sem chave). */
export function modeloDemonstracao() {
  return criarModeloFalso({
    streams: [
      {
        stop_reason: "end_turn",
        content: [
          {
            type: "text",
            text:
              "(Modo demonstração: configure ANTHROPIC_API_KEY para respostas reais.) " +
              "Context rot é quando a conversa fica tão longa que o agente começa a esquecer regras e repetir erros. " +
              "Quando isso acontecer, limpe o contexto e recomece com um resumo curto.",
          },
        ],
      },
    ],
    creates: [
      {
        tema: "contexto",
        enunciado: "(Demonstração) Você vai começar a fase de Plan do RPI. O que você cola na sessão nova?",
        alternativas: [
          "A conversa inteira da sessão de Research",
          "Só o RESEARCH.md revisado",
          "Nada, o agente lembra da sessão anterior",
          "O repositório inteiro compactado",
        ],
        correta: 1,
        explicacao: "Cada fase recebe só o artefato da anterior, para começar com o contexto limpo.",
      },
    ],
  });
}
