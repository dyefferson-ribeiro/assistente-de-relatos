// "IA" do modo demo: regras simples, sem chamar nenhum serviço externo.
// Serve para três coisas:
// 1. desenvolver e testar sem chave de API;
// 2. manter o protótipo funcionando se o Gemini falhar ou estourar o limite;
// 3. mostrar, na apresentação, a diferença entre regras fixas e IA de verdade.
//
// Ela devolve exatamente o mesmo formato que a IA real (mesmo "contrato").

import { CAMPOS, NAO_INFORMADO, montarChecklist, primeiroPendente } from '../dominio/checklist.js';

// Deixa o texto em minúsculas e sem acentos, para comparar palavras com facilidade.
export function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function contemAlguma(texto, palavras) {
  for (const palavra of palavras) {
    if (texto.includes(palavra)) return true;
  }
  return false;
}

const PALAVRAS_POR_AREA = {
  checkout_pagamento: ['pix', 'boleto', 'cartao', 'checkout', 'pagamento', 'pagar', 'compra', 'comprar', 'cupom', 'qr code'],
  area_de_membros: ['aula', 'curso', 'modulo', 'video', 'area de membros', 'acesso', 'acessar', 'pdf', 'material'],
  links_creator: ['link', 'creator', 'comissao', 'afiliado', 'venda sumiu', 'minha venda'],
  painel_produtor: ['painel', 'preco', 'relatorio', 'exportar', 'csv', 'configuracao'],
};

export function detectarArea(texto) {
  const t = normalizarTexto(texto);
  for (const [area, palavras] of Object.entries(PALAVRAS_POR_AREA)) {
    if (contemAlguma(t, palavras)) return area;
  }
  return 'outro';
}

const PERGUNTA_DETALHE_POR_AREA = {
  checkout_pagamento: { pergunta: 'Qual forma de pagamento estava sendo usada?', respostasRapidas: ['Pix', 'Cartão', 'Boleto'] },
  area_de_membros: { pergunta: 'Qual curso e qual aula ou módulo?', respostasRapidas: [] },
  links_creator: { pergunta: 'Qual link foi usado e mais ou menos quando foi a venda?', respostasRapidas: [] },
  painel_produtor: { pergunta: 'Qual configuração ou relatório estava sendo usado?', respostasRapidas: [] },
};

// Pistas no texto que indicam que uma informação já foi dada.
const PISTAS = {
  onde_aconteceu: [...Object.values(PALAVRAS_POR_AREA).flat(), 'pagina', 'tela', 'login', 'cadastro'],
  ambiente: ['celular', 'android', 'iphone', 'ios', 'computador', 'notebook', 'chrome', 'safari', 'firefox', 'edge', 'aplicativo', ' app'],
  frequencia: ['sempre', 'as vezes', 'toda vez', 'uma vez', 'de vez em quando'],
  abrangencia: ['clientes', 'varios', 'varias', 'todos', 'todo mundo', 'ninguem', 'so comigo', 'outras pessoas'],
  resultado_esperado: ['deveria', 'esperava', 'era para', 'era pra'],
  detalhe_da_area: ['pix', 'cartao', 'boleto', 'modulo', 'aula', 'curso', 'link'],
};

function camposColetadosNoRelato(relato) {
  const t = normalizarTexto(relato);
  const coletados = [];

  // Um relato curto e vago ("não funciona", "deu erro") ainda não diz o que aconteceu.
  const vago = contemAlguma(t, ['nao funciona', 'deu problema', 'deu erro', 'bugou', 'sumiu', 'nao consigo', 'quebrou']);
  const palavras = t.split(/\s+/).length;
  if (palavras >= 4 && !(vago && palavras < 10)) coletados.push('resultado_obtido');

  // Mensagem de erro só conta se vier entre aspas (o texto exato).
  if (/["'“”].{3,}["'“”]/.test(relato)) coletados.push('mensagem_de_erro');

  for (const [campo, pistas] of Object.entries(PISTAS)) {
    if (contemAlguma(t, pistas)) coletados.push(campo);
  }
  return coletados;
}

function analisarEntrevista({ relato, historico }) {
  const coletados = camposColetadosNoRelato(relato);
  const checklist = montarChecklist({ coletadosPelaIa: coletados, historico });
  const campo = primeiroPendente(checklist);

  if (!campo) {
    return { acao: 'concluir', pergunta: '', campo_alvo: null, respostas_rapidas: [], campos_coletados: coletados };
  }

  let { pergunta, respostasRapidas } = CAMPOS[campo];
  if (campo === 'detalhe_da_area') {
    const especifica = PERGUNTA_DETALHE_POR_AREA[detectarArea(relato)];
    if (especifica) ({ pergunta, respostasRapidas } = especifica);
  }

  return { acao: 'perguntar', pergunta, campo_alvo: campo, respostas_rapidas: respostasRapidas, campos_coletados: coletados };
}

// ---------- Relatório ----------

function respostaDe(historico, campo) {
  const item = historico.find((h) => h.campo_alvo === campo && !h.nao_sei);
  return item ? item.resposta : '';
}

function extrairAmbiente(texto) {
  const t = normalizarTexto(texto);
  const achar = (opcoes) => {
    for (const [palavras, valor] of opcoes) {
      if (contemAlguma(t, palavras)) return valor;
    }
    return NAO_INFORMADO;
  };
  return {
    dispositivo: achar([[['celular', 'android', 'iphone'], 'celular'], [['tablet', 'ipad'], 'tablet'], [['computador', 'notebook', 'pc'], 'computador']]),
    sistema: achar([[['android'], 'Android'], [['iphone', 'ios', 'ipad'], 'iOS'], [['windows'], 'Windows'], [['mac'], 'macOS']]),
    navegador: achar([[['chrome'], 'Chrome'], [['safari'], 'Safari'], [['firefox'], 'Firefox'], [['edge'], 'Edge']]),
    app_ou_site: achar([[['aplicativo', ' app'], 'app'], [['site', 'navegador', 'chrome', 'safari', 'firefox', 'edge'], 'site']]),
  };
}

function classificarFrequencia(texto) {
  const t = normalizarTexto(texto);
  if (!t) return 'nao_informado';
  if (contemAlguma(t, ['sempre', 'toda vez'])) return 'sempre';
  if (contemAlguma(t, ['as vezes', 'de vez em quando'])) return 'as_vezes';
  if (contemAlguma(t, ['uma vez'])) return 'uma_vez';
  return 'nao_informado';
}

function classificarAbrangencia(texto) {
  const t = normalizarTexto(texto);
  if (!t) return 'nao_informado';
  if (contemAlguma(t, ['varios', 'varias', 'clientes', 'todos', 'todo mundo', 'outras pessoas'])) return 'varios_usuarios';
  if (contemAlguma(t, ['so uma', 'so comigo', 'so eu', 'apenas uma', 'um cliente', 'uma cliente'])) return 'so_uma_pessoa';
  return 'nao_informado';
}

// As regras de gravidade aprovadas (docs/MODELAGEM.md, seção 4), em código.
export function sugerirGravidade({ area, textoCompleto, abrangencia }) {
  const t = normalizarTexto(textoCompleto);
  const visual = contemAlguma(t, ['texto', 'cor', 'ingles', 'layout', 'alinhad', 'fonte', 'digitacao']);
  const impede = contemAlguma(t, ['nao funciona', 'nao consigo', 'nao carrega', 'nao abre', 'nao aparece', 'trava', 'sumiu', 'bloquead']);
  const fluxoCritico = area === 'checkout_pagamento' || area === 'area_de_membros';

  if (impede && fluxoCritico && abrangencia === 'varios_usuarios') {
    return { nivel: 'critica', justificativa: 'Impede pagamento ou acesso ao produto e afeta vários usuários.' };
  }
  if (impede && fluxoCritico) {
    return { nivel: 'alta', justificativa: 'Impede pagamento ou acesso ao produto; não se sabe se afeta outras pessoas.' };
  }
  if (visual && !impede) {
    return { nivel: 'baixa', justificativa: 'Parece um problema visual ou de texto.' };
  }
  if (impede) {
    return { nivel: 'alta', justificativa: 'Impede uma tarefa importante.' };
  }
  return { nivel: 'media', justificativa: 'Atrapalha, mas não há indício de que impeça a tarefa.' };
}

function resumirTitulo(relato) {
  const primeiraFrase = relato.split(/[.!?\n]/)[0].trim();
  const curto = primeiraFrase.length > 80 ? `${primeiraFrase.slice(0, 77)}...` : primeiraFrase;
  return curto.charAt(0).toUpperCase() + curto.slice(1);
}

function gerarRelatorio({ relato, historico }) {
  const respostas = historico.filter((h) => !h.nao_sei).map((h) => h.resposta).join(' ');
  const textoCompleto = `${relato} ${respostas}`;
  const area = detectarArea(textoCompleto);
  const abrangencia = classificarAbrangencia(`${respostaDe(historico, 'abrangencia')} ${relato}`);
  const onde = respostaDe(historico, 'onde_aconteceu');

  const passos = [];
  if (onde) passos.push(`Ir até: ${onde}`);
  passos.push(`Repetir a ação descrita no relato: "${relato}"`);

  return {
    titulo: resumirTitulo(relato),
    area,
    passos_para_reproduzir: passos,
    resultado_esperado: respostaDe(historico, 'resultado_esperado'),
    resultado_obtido: respostaDe(historico, 'resultado_obtido') || relato,
    mensagem_de_erro: respostaDe(historico, 'mensagem_de_erro'),
    ambiente: extrairAmbiente(`${respostaDe(historico, 'ambiente')} ${relato}`),
    frequencia: classificarFrequencia(`${respostaDe(historico, 'frequencia')} ${relato}`),
    abrangencia,
    gravidade_sugerida: sugerirGravidade({ area, textoCompleto, abrangencia }),
  };
}

// ---------- Duplicados ----------

const PALAVRAS_IGNORADAS = new Set(['para', 'quando', 'esta', 'esse', 'essa', 'isso', 'pela', 'pelo', 'como', 'mais', 'nao', 'sem', 'com', 'que', 'uma', 'tela', 'aparece', 'cliente', 'clientes']);

function palavrasChave(texto) {
  const palavras = normalizarTexto(texto).match(/[a-z0-9]{3,}/g) || [];
  return new Set(palavras.filter((p) => !PALAVRAS_IGNORADAS.has(p)));
}

function buscarDuplicado({ relatorio, bugs }) {
  const doRelato = palavrasChave(`${relatorio.titulo} ${relatorio.resultado_obtido} ${relatorio.ambiente.sistema}`);
  let melhor = null;

  for (const bug of bugs) {
    const doBug = palavrasChave(`${bug.titulo} ${bug.resumo} ${bug.ambiente}`);
    const emComum = [...doRelato].filter((p) => doBug.has(p));
    const pontos = emComum.length + (bug.area === relatorio.area ? 1 : 0);
    if (!melhor || pontos > melhor.pontos) {
      melhor = { bug, emComum, pontos };
    }
  }

  if (!melhor || melhor.emComum.length < 2) {
    return { bug_id: null, confianca: 'baixa', justificativa: 'Nenhum bug aberto parecido o suficiente.' };
  }

  return {
    bug_id: melhor.bug.id,
    confianca: melhor.emComum.length >= 4 ? 'alta' : 'media',
    justificativa: `Palavras em comum: ${melhor.emComum.slice(0, 6).join(', ')}.`,
  };
}

export function criarIaDemo() {
  return {
    nome: 'demo',
    analisarEntrevista: async (entrada) => analisarEntrevista(entrada),
    gerarRelatorio: async (entrada) => gerarRelatorio(entrada),
    buscarDuplicado: async (entrada) => buscarDuplicado(entrada),
  };
}
