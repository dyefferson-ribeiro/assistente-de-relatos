// Implementação do adapter de IA usando o Gemini (SDK oficial @google/genai).
// Ela devolve o JSON "cru" da IA; quem valida é o provedor.js.

import { GoogleGenAI } from '@google/genai';
import { PROMPT_ENTREVISTA, PROMPT_RELATORIO, PROMPT_DUPLICADO } from './prompts.js';

const TEMPO_LIMITE_MS = 15000;

// Se a IA demorar demais, desistimos e deixamos o provedor usar o plano B.
function comTempoLimite(promessa, ms) {
  let temporizador;
  const limite = new Promise((_, rejeitar) => {
    temporizador = setTimeout(() => rejeitar(new Error(`tempo limite de ${ms} ms excedido`)), ms);
  });
  return Promise.race([promessa, limite]).finally(() => clearTimeout(temporizador));
}

export function criarIaGemini({ chave, modelo }) {
  const ai = new GoogleGenAI({ apiKey: chave });

  async function gerarJson(instrucoes, dados) {
    const chamada = ai.models.generateContent({
      model: modelo,
      // Os dados do cliente vão separados das instruções (proteção contra prompt injection).
      contents: JSON.stringify(dados),
      config: {
        systemInstruction: instrucoes,
        responseMimeType: 'application/json', // pede ao Gemini para responder em JSON
        temperature: 0.2, // respostas mais estáveis e menos "criativas"
      },
    });
    const resposta = await comTempoLimite(chamada, TEMPO_LIMITE_MS);
    return JSON.parse(resposta.text);
  }

  return {
    nome: 'gemini',
    modelo,

    analisarEntrevista: ({ relato, perfil, historico }) =>
      gerarJson(PROMPT_ENTREVISTA, {
        relato,
        perfil,
        historico,
        ja_resolvidos: historico.map((item) => item.campo_alvo),
      }),

    gerarRelatorio: ({ relato, perfil, historico }) =>
      gerarJson(PROMPT_RELATORIO, { relato, perfil, historico }),

    buscarDuplicado: ({ relatorio, historico = [], bugs }) =>
      gerarJson(PROMPT_DUPLICADO, {
        relatorio_novo: {
          titulo: relatorio.titulo,
          area: relatorio.area,
          resultado_obtido: relatorio.resultado_obtido,
          ambiente: relatorio.ambiente,
          passos: relatorio.passos_para_reproduzir,
        },
        entrevista: historico
          .filter((item) => !item.nao_sei)
          .map(({ pergunta, resposta }) => ({ pergunta, resposta })),
        bugs_abertos: bugs.map(({ id, titulo, area, resumo, ambiente }) => ({ id, titulo, area, resumo, ambiente })),
      }),
  };
}
