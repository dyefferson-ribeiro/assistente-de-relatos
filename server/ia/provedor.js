// O "adapter" de IA: o resto do sistema conversa só com este arquivo,
// sem saber se por trás está o Gemini ou o modo demo.
//
// Regras:
// - toda resposta da IA é validada contra um esquema (Zod);
// - se a IA real falhar ou responder fora do formato, tenta mais uma vez;
// - se o limite de uso estourar (erro 429), não insiste: pausa a IA real por
//   um tempo e usa o modo demo nesse intervalo ("disjuntor");
// - se falhar de novo, usa o modo demo e avisa (ia.modo = "demo").

import { criarIaDemo } from './demo.js';
import { RespostaEntrevistaIa, RelatorioIa, DuplicadoIa } from '../dominio/esquemas.js';

const TENTATIVAS = 2;
const PAUSA_APOS_LIMITE_MS = 30000;

function ehLimiteDeUso(erro) {
  return erro?.status === 429 || /\b429\b|RESOURCE_EXHAUSTED/.test(String(erro?.message));
}

// Só a primeira linha e no máximo 120 caracteres: o log não deve virar um livro.
function resumirErro(erro) {
  if (ehLimiteDeUso(erro)) return 'limite de uso da API atingido (429)';
  return String(erro?.message ?? erro).split('\n')[0].slice(0, 120);
}

export function criarIA({ principal = null, log = console, agora = () => Date.now() } = {}) {
  const demo = criarIaDemo();
  let pausadaAte = 0;

  async function executar(tarefa, entrada, esquema) {
    let motivo = principal ? 'falha_na_ia' : 'sem_ia_configurada';

    if (principal && agora() < pausadaAte) {
      motivo = 'limite_de_uso';
    } else if (principal) {
      for (let tentativa = 1; tentativa <= TENTATIVAS; tentativa++) {
        try {
          const resposta = await principal[tarefa](entrada);
          const validacao = esquema.safeParse(resposta);
          if (validacao.success) {
            return { dados: validacao.data, ia: { provedor: principal.nome, modo: 'real' } };
          }
          log.warn(`[ia] ${tarefa}: resposta fora do formato (tentativa ${tentativa})`);
        } catch (erro) {
          log.warn(`[ia] ${tarefa}: falhou (tentativa ${tentativa}): ${resumirErro(erro)}`);
          if (ehLimiteDeUso(erro)) {
            // Insistir agora só gastaria tempo: o limite vale por um minuto.
            pausadaAte = agora() + PAUSA_APOS_LIMITE_MS;
            motivo = 'limite_de_uso';
            log.warn(`[ia] IA real pausada por ${PAUSA_APOS_LIMITE_MS / 1000}s; usando o modo demo`);
            break;
          }
        }
      }
    }

    // Plano B: o modo demo também passa pela mesma validação.
    const dados = esquema.parse(await demo[tarefa](entrada));
    return { dados, ia: { provedor: 'demo', modo: 'demo', motivo } };
  }

  return {
    analisarEntrevista: (entrada) => executar('analisarEntrevista', entrada, RespostaEntrevistaIa),
    gerarRelatorio: (entrada) => executar('gerarRelatorio', entrada, RelatorioIa),
    buscarDuplicado: (entrada) => executar('buscarDuplicado', entrada, DuplicadoIa),
    status: () => ({
      provedor: principal ? principal.nome : 'demo',
      modelo: principal?.modelo ?? null,
      modo: principal ? 'real' : 'demo',
      pausada_por_limite: principal ? agora() < pausadaAte : false,
    }),
  };
}
