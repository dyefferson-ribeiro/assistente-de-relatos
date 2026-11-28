// Textos exibidos na tela para cada valor técnico da API.

export const PERFIS = [
  { valor: 'comprador', rotulo: 'Comprador' },
  { valor: 'produtor', rotulo: 'Produtor' },
  { valor: 'creator', rotulo: 'Creator' },
];

const DETALHE_POR_PERFIL = {
  comprador: 'Pagamento ou curso',
  produtor: 'Configuração usada',
  creator: 'Link e data da venda',
};

// Ordem em que as informações aparecem no checklist.
export function rotulosDoChecklist(perfil) {
  return [
    ['resultado_obtido', 'O que aconteceu'],
    ['onde_aconteceu', 'Onde aconteceu'],
    ['ambiente', 'Dispositivo'],
    ['abrangencia', 'Quantas pessoas'],
    ['mensagem_de_erro', 'Mensagem de erro'],
    ['detalhe_da_area', DETALHE_POR_PERFIL[perfil] || 'Detalhe da área'],
    ['frequencia', 'Frequência'],
    ['resultado_esperado', 'O que deveria acontecer'],
  ];
}

export const GRAVIDADES = {
  critica: 'Crítica',
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};

export const LACUNAS = {
  resultado_esperado: 'o que deveria acontecer',
  resultado_obtido: 'o que aconteceu',
  mensagem_de_erro: 'mensagem de erro',
  ambiente: 'dispositivo',
  frequencia: 'frequência',
  abrangencia: 'quantas pessoas',
};

export const FREQUENCIAS = {
  sempre: 'Sempre',
  as_vezes: 'Às vezes',
  uma_vez: 'Uma vez',
  nao_informado: 'não informado',
};

export const ABRANGENCIAS = {
  so_uma_pessoa: 'Só uma pessoa',
  varios_usuarios: 'Vários usuários',
  nao_informado: 'não informado',
};

export const CONFIANCAS = { alta: 'alta', media: 'média', baixa: 'baixa' };

export function rotuloDoPerfil(valor) {
  for (let i = 0; i < PERFIS.length; i++) {
    if (PERFIS[i].valor === valor) return PERFIS[i].rotulo;
  }
  return valor;
}

// De onde veio o relatório: Gemini, modo demonstração ou exemplo fictício.
export function rotuloDaIa(ia) {
  if (ia?.provedor === 'exemplo') return 'exemplo fictício';
  if (ia?.modo === 'demo') return 'modo demonstração';
  return 'Gemini';
}

// "há 5 min", "há 3 h", "há 2 dias"
export function tempoAtras(dataIso, agora = Date.now()) {
  const minutos = Math.max(Math.round((agora - new Date(dataIso).getTime()) / 60000), 0);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.round(horas / 24);
  return dias === 1 ? 'há 1 dia' : `há ${dias} dias`;
}
