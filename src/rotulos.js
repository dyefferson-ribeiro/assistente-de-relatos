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
