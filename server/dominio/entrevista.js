// Regras da entrevista: decide se faz mais uma pergunta ou se conclui.
// A IA sugere; o código tem a palavra final sobre o limite e sobre o checklist.

import { CAMPOS, LIMITE_PERGUNTAS, montarChecklist, primeiroPendente } from './checklist.js';

export async function proximaPergunta(pedido, ia) {
  const { relato, perfil, historico } = pedido;

  const { dados, ia: infoIa } = await ia.analisarEntrevista({ relato, perfil, historico });

  // Só aceitamos da IA os nomes de campo que existem no nosso mapa.
  const coletadosPelaIa = dados.campos_coletados.filter((campo) => campo in CAMPOS);

  const limiteAtingido = historico.length >= LIMITE_PERGUNTAS;
  let acao = limiteAtingido ? 'concluir' : dados.acao;
  let campoAlvo = dados.campo_alvo;
  let pergunta = dados.pergunta;
  let respostasRapidas = dados.respostas_rapidas;

  if (acao === 'perguntar') {
    const semAlvo = montarChecklist({ coletadosPelaIa, historico });

    // Proteção: a IA não pode perguntar de novo algo já respondido (ou já
    // marcado como "não sei"), nem fazer uma pergunta vazia.
    const alvoInvalido = !campoAlvo || semAlvo[campoAlvo] !== 'pendente' || !pergunta;

    if (alvoInvalido) {
      campoAlvo = primeiroPendente(semAlvo);
      if (campoAlvo) {
        pergunta = CAMPOS[campoAlvo].pergunta;
        respostasRapidas = CAMPOS[campoAlvo].respostasRapidas;
      } else {
        acao = 'concluir';
      }
    }
  }

  // A tela já tem o botão "Cliente não sabe": tiramos opções repetidas como "Não sei".
  respostasRapidas = respostasRapidas.filter((opcao) => !/n[aã]o sei/i.test(opcao));

  if (acao === 'concluir') {
    campoAlvo = null;
    pergunta = '';
    respostasRapidas = [];
  }

  return {
    acao,
    pergunta,
    campo_alvo: campoAlvo,
    respostas_rapidas: respostasRapidas,
    checklist: montarChecklist({ coletadosPelaIa, historico, campoAlvo }),
    perguntas_feitas: historico.length,
    limite_perguntas: LIMITE_PERGUNTAS,
    ia: infoIa,
  };
}
