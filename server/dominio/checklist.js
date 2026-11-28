// O "mapa de informações necessárias" que a entrevista precisa descobrir.
// Ver docs/MODELAGEM.md, seção 3.

export const LIMITE_PERGUNTAS = 5;

export const NAO_INFORMADO = 'não informado';

export const CAMPOS = {
  onde_aconteceu: {
    rotulo: 'Onde aconteceu',
    pergunta: 'Em qual tela ou etapa isso aconteceu?',
    respostasRapidas: [],
  },
  resultado_esperado: {
    rotulo: 'O que deveria acontecer',
    pergunta: 'O que deveria ter acontecido?',
    respostasRapidas: [],
  },
  resultado_obtido: {
    rotulo: 'O que aconteceu',
    pergunta: 'O que aconteceu de fato? O que apareceu na tela?',
    respostasRapidas: [],
  },
  mensagem_de_erro: {
    rotulo: 'Mensagem de erro',
    pergunta: 'Apareceu alguma mensagem de erro? Se sim, qual era o texto?',
    respostasRapidas: ['Não apareceu mensagem'],
  },
  ambiente: {
    rotulo: 'Dispositivo e navegador',
    pergunta: 'Foi no celular ou no computador? E em qual navegador ou aplicativo?',
    respostasRapidas: ['Celular', 'Computador', 'Aplicativo'],
  },
  frequencia: {
    rotulo: 'Frequência',
    pergunta: 'Isso acontece sempre ou só às vezes?',
    respostasRapidas: ['Sempre', 'Às vezes', 'Aconteceu uma vez'],
  },
  abrangencia: {
    rotulo: 'Quantas pessoas',
    pergunta: 'Aconteceu só com uma pessoa ou com várias?',
    respostasRapidas: ['Só uma pessoa', 'Várias pessoas'],
  },
  detalhe_da_area: {
    rotulo: 'Detalhe da área',
    pergunta: 'Pode dar um detalhe a mais? Por exemplo: a forma de pagamento, o curso ou o link usado.',
    respostasRapidas: [],
  },
};

export const NOMES_CAMPOS = Object.keys(CAMPOS);

// Ordem de importância: quando o código precisa escolher a próxima pergunta
// sozinho, começa pelo que mais ajuda o QA a reproduzir o bug.
// A mesma ordem está escrita no prompt da IA (server/ia/prompts.js).
export const PRIORIDADE = [
  'resultado_obtido',
  'onde_aconteceu',
  'ambiente',
  'abrangencia',
  'mensagem_de_erro',
  'detalhe_da_area',
  'frequencia',
  'resultado_esperado',
];

export function checklistInicial() {
  const checklist = {};
  for (const campo of NOMES_CAMPOS) {
    checklist[campo] = 'pendente';
  }
  return checklist;
}

/**
 * Monta o checklist juntando duas fontes:
 * 1. o que a IA diz que já foi coletado (pode errar);
 * 2. o que o código sabe com certeza (o histórico de perguntas e respostas).
 * A fonte 2 sempre vence: se a pessoa clicou em "não sei", o campo é
 * "nao_informado", mesmo que a IA ache o contrário.
 */
export function montarChecklist({ coletadosPelaIa = [], historico = [], campoAlvo = null }) {
  const checklist = checklistInicial();

  for (const campo of coletadosPelaIa) {
    if (campo in checklist) {
      checklist[campo] = 'coletado';
    }
  }

  for (const item of historico) {
    checklist[item.campo_alvo] = item.nao_sei ? 'nao_informado' : 'coletado';
  }

  if (campoAlvo && checklist[campoAlvo] === 'pendente') {
    checklist[campoAlvo] = 'perguntando';
  }

  return checklist;
}

export function primeiroPendente(checklist) {
  for (const campo of PRIORIDADE) {
    if (checklist[campo] === 'pendente') {
      return campo;
    }
  }
  return null;
}
