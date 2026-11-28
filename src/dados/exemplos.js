// Relatos FICTÍCIOS que já aparecem na fila do QA quando o avaliador abre o protótipo.
// Sem eles, a fila começaria vazia (o localStorage é de cada navegador).
// As datas são calculadas a partir de "agora", para que "hoje" sempre faça sentido.
// Os exemplos marcados como confirmados no BUG-104 já estão contados nos
// 6 relatos vinculados de data/bugs-abertos.json.

const HORA = 60 * 60 * 1000;

const AMBIENTE_VAZIO = { dispositivo: 'não informado', sistema: 'não informado', navegador: 'não informado', app_ou_site: 'não informado' };

// Preenche os campos que se repetem, para cada exemplo mostrar só o que importa.
function exemplo(agora, horasAtras, dados) {
  return {
    relato_original: '',
    perfil_do_cliente: 'comprador',
    mensagem_de_erro: 'não informado',
    lacunas: [],
    possivel_duplicado: null,
    entrevista: [],
    qa: { status: 'novo', reproduziu: null, notas: '' },
    ia: { provedor: 'exemplo', modo: 'real' },
    ...dados,
    ambiente: { ...AMBIENTE_VAZIO, ...dados.ambiente },
    criado_em: new Date(agora - horasAtras * HORA).toISOString(),
    exemplo: true,
  };
}

function duplicadoPix(decisao, confianca, justificativa) {
  return {
    bug_id: 'BUG-104',
    titulo: 'QR Code do Pix não carrega no Android',
    relatos_vinculados: 6,
    confianca,
    justificativa,
    decisao_humana: decisao,
  };
}

export function criarExemplos(agora = Date.now()) {
  return [
    exemplo(agora, 0.5, {
      id: 'REL-EX000001',
      relato_original: 'cliente disse que o pix não aparece',
      titulo: 'QR Code do Pix não aparece no checkout pelo celular',
      area: 'checkout_pagamento',
      passos_para_reproduzir: ['Abrir o checkout de um curso pelo celular Android', 'Escolher Pix como forma de pagamento', 'Aguardar o QR Code'],
      resultado_esperado: 'O QR Code do Pix aparece para pagamento',
      resultado_obtido: 'A área do QR Code fica carregando e não mostra nada',
      ambiente: { dispositivo: 'celular', sistema: 'Android', navegador: 'Chrome' },
      frequencia: 'sempre',
      abrangencia: 'so_uma_pessoa',
      gravidade_sugerida: { nivel: 'alta', justificativa: 'Bloqueia o pagamento para um cliente; ainda há a opção de cartão.' },
      possivel_duplicado: duplicadoPix('pendente', 'alta', 'Mesmo sintoma (QR Code não carrega), mesma forma de pagamento e mesmo sistema (Android).'),
      entrevista: [
        { pergunta: 'O que aparece na tela quando você tenta pagar?', resposta: 'Fica carregando e o QR Code não aparece' },
        { pergunta: 'Você está no celular ou no computador?', resposta: 'Celular Android, pelo Chrome' },
        { pergunta: 'Acontece toda vez que você tenta?', resposta: 'Sim, tentei três vezes' },
        { pergunta: 'Aparece alguma mensagem de erro?', resposta: 'Não sei' },
      ],
      lacunas: ['mensagem_de_erro'],
      mensagem_de_erro: 'não informado',
    }),
    exemplo(agora, 2, {
      id: 'REL-EX000002',
      relato_original: 'o pix não gera o código',
      titulo: 'Pix não gera QR Code no aplicativo Android',
      area: 'checkout_pagamento',
      passos_para_reproduzir: ['Abrir o checkout pelo aplicativo no Android', 'Selecionar Pix', 'Tocar em "Gerar QR Code"'],
      resultado_esperado: 'O QR Code é gerado',
      resultado_obtido: 'Aparece "Erro ao carregar" no lugar do QR Code',
      mensagem_de_erro: 'Erro ao carregar',
      ambiente: { dispositivo: 'celular', sistema: 'Android', app_ou_site: 'aplicativo' },
      frequencia: 'sempre',
      abrangencia: 'varios_usuarios',
      gravidade_sugerida: { nivel: 'critica', justificativa: 'Bloqueia o pagamento e o cliente relata que amigos também não conseguem.' },
      possivel_duplicado: duplicadoPix('confirmado', 'alta', 'Mesmo sintoma no Pix, no Android.'),
    }),
    exemplo(agora, 4, {
      id: 'REL-EX000003',
      relato_original: 'não consigo pagar com pix',
      titulo: 'QR Code do Pix não carrega no Android durante o lançamento',
      area: 'checkout_pagamento',
      passos_para_reproduzir: ['Abrir o checkout de um lançamento no celular', 'Escolher Pix', 'Aguardar o QR Code'],
      resultado_esperado: 'O QR Code aparece',
      resultado_obtido: 'O QR Code não carrega',
      ambiente: { dispositivo: 'celular', sistema: 'Android' },
      frequencia: 'sempre',
      abrangencia: 'nao_informado',
      gravidade_sugerida: { nivel: 'alta', justificativa: 'Bloqueia o pagamento; não se sabe quantas pessoas são afetadas.' },
      possivel_duplicado: duplicadoPix('confirmado', 'media', 'Mesmo sintoma no Pix; o sistema bate.'),
      lacunas: ['abrangencia', 'mensagem_de_erro'],
    }),
    exemplo(agora, 1, {
      id: 'REL-EX000004',
      perfil_do_cliente: 'creator',
      relato_original: 'minha venda sumiu',
      titulo: 'Venda feita pelo link do creator não aparece no painel',
      area: 'links_creator',
      passos_para_reproduzir: ['Compartilhar o link de divulgação do creator', 'Comprador abre o link no celular e conclui a compra no computador', 'Creator abre o painel de vendas'],
      resultado_esperado: 'A venda aparece no painel do creator',
      resultado_obtido: 'A venda não aparece no painel',
      ambiente: { dispositivo: 'computador e celular' },
      frequencia: 'uma_vez',
      abrangencia: 'so_uma_pessoa',
      gravidade_sugerida: { nivel: 'media', justificativa: 'O creator pode perder comissão, mas a venda foi concluída.' },
      possivel_duplicado: {
        bug_id: 'BUG-108',
        titulo: 'Venda pelo link do creator não aparece quando a compra é feita em outro aparelho',
        relatos_vinculados: 2,
        confianca: 'media',
        justificativa: 'A compra começou no celular e terminou no computador, como no BUG-108.',
        decisao_humana: 'pendente',
      },
      lacunas: ['mensagem_de_erro'],
    }),
    exemplo(agora, 3, {
      id: 'REL-EX000005',
      relato_original: 'o cartão não passa de jeito nenhum',
      titulo: 'Pagamento com cartão recusado para vários compradores',
      area: 'checkout_pagamento',
      passos_para_reproduzir: ['Abrir o checkout de qualquer curso', 'Pagar com cartão de crédito', 'Confirmar o pagamento'],
      resultado_esperado: 'O pagamento é aprovado',
      resultado_obtido: 'Aparece "Transação não autorizada" mesmo com cartão válido',
      mensagem_de_erro: 'Transação não autorizada',
      ambiente: { dispositivo: 'computador', navegador: 'Chrome' },
      frequencia: 'sempre',
      abrangencia: 'varios_usuarios',
      gravidade_sugerida: { nivel: 'critica', justificativa: 'Bloqueia o pagamento para muitos usuários.' },
    }),
    exemplo(agora, 26, {
      id: 'REL-EX000006',
      relato_original: 'o certificado saiu com o nome errado',
      titulo: 'Nome do curso aparece cortado no certificado',
      area: 'area_de_membros',
      passos_para_reproduzir: ['Concluir um curso com nome longo', 'Baixar o certificado'],
      resultado_esperado: 'O certificado mostra o nome completo do curso',
      resultado_obtido: 'O nome do curso aparece cortado no fim',
      ambiente: { dispositivo: 'computador' },
      frequencia: 'sempre',
      abrangencia: 'so_uma_pessoa',
      gravidade_sugerida: { nivel: 'baixa', justificativa: 'Problema visual; o certificado é emitido.' },
    }),
    exemplo(agora, 30, {
      id: 'REL-EX000007',
      perfil_do_cliente: 'produtor',
      relato_original: 'a imagem da capa não troca',
      titulo: 'Nova imagem de capa do produto não é salva',
      area: 'painel_produtor',
      passos_para_reproduzir: ['Abrir o produto no painel do produtor', 'Enviar uma nova imagem de capa', 'Clicar em salvar e recarregar a página'],
      resultado_esperado: 'A nova capa aparece no produto',
      resultado_obtido: 'A capa antiga continua aparecendo',
      ambiente: { dispositivo: 'computador', navegador: 'Edge' },
      frequencia: 'as_vezes',
      abrangencia: 'so_uma_pessoa',
      gravidade_sugerida: { nivel: 'media', justificativa: 'Atrapalha, mas o produto continua à venda.' },
      possivel_duplicado: {
        bug_id: 'BUG-111',
        titulo: 'Alteração de preço do produto não é salva',
        relatos_vinculados: 1,
        confianca: 'baixa',
        justificativa: 'Os dois são alterações do produto que não ficam salvas, mas os campos são diferentes.',
        decisao_humana: 'rejeitado',
      },
      qa: { status: 'em_analise', reproduziu: false, notas: '' },
    }),
  ];
}
