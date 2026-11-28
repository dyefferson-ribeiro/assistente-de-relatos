// Testes das regras do domínio. Rodar com: npm test
// Usamos o executor de testes nativo do Node (node:test), sem biblioteca extra.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarChecklist, primeiroPendente, LIMITE_PERGUNTAS } from '../server/dominio/checklist.js';
import { proximaPergunta } from '../server/dominio/entrevista.js';
import { calcularLacunas, normalizar, gerarRelatorio } from '../server/dominio/relatorio.js';
import { criarIA } from '../server/ia/provedor.js';

// Uma IA falsa que sempre devolve a mesma resposta: assim testamos o código, não a IA.
function iaFalsa(respostaEntrevista) {
  return criarIA({
    principal: {
      nome: 'falsa',
      analisarEntrevista: async () => respostaEntrevista,
      gerarRelatorio: async () => { throw new Error('não usado'); },
      buscarDuplicado: async () => { throw new Error('não usado'); },
    },
    log: { warn() {} },
  });
}

test('"não sei" vira nao_informado, mesmo que a IA diga que foi coletado', () => {
  const checklist = montarChecklist({
    coletadosPelaIa: ['ambiente'],
    historico: [{ pergunta: 'Celular?', campo_alvo: 'ambiente', resposta: '', nao_sei: true }],
  });
  assert.equal(checklist.ambiente, 'nao_informado');
});

test('o campo sendo perguntado aparece como "perguntando"', () => {
  const checklist = montarChecklist({ campoAlvo: 'frequencia' });
  assert.equal(checklist.frequencia, 'perguntando');
  assert.equal(checklist.ambiente, 'pendente');
});

test('a prioridade começa pelo que aconteceu', () => {
  assert.equal(primeiroPendente(montarChecklist({})), 'resultado_obtido');
});

test('o código encerra a entrevista no limite, mesmo que a IA queira perguntar mais', async () => {
  const ia = iaFalsa({ acao: 'perguntar', pergunta: 'Mais uma?', campo_alvo: 'frequencia', campos_coletados: [] });
  const historico = Array.from({ length: LIMITE_PERGUNTAS }, (_, i) => ({
    pergunta: `P${i}`, campo_alvo: 'detalhe_da_area', resposta: 'x', nao_sei: false,
  }));
  const resposta = await proximaPergunta({ relato: 'o pix não funciona', perfil: 'atendente', historico }, ia);
  assert.equal(resposta.acao, 'concluir');
  assert.equal(resposta.pergunta, '');
});

test('se a IA repetir uma pergunta já respondida, o código escolhe outra', async () => {
  const ia = iaFalsa({ acao: 'perguntar', pergunta: 'Foi no celular?', campo_alvo: 'ambiente', campos_coletados: [] });
  const historico = [{ pergunta: 'Foi no celular?', campo_alvo: 'ambiente', resposta: 'celular', nao_sei: false }];
  const resposta = await proximaPergunta({ relato: 'o pix não funciona', perfil: 'atendente', historico }, ia);
  assert.equal(resposta.acao, 'perguntar');
  assert.notEqual(resposta.campo_alvo, 'ambiente');
  assert.equal(resposta.checklist[resposta.campo_alvo], 'perguntando');
});

test('se a IA responder fora do formato, o sistema usa o modo demo e avisa', async () => {
  const ia = iaFalsa({ formato: 'totalmente errado' });
  const resposta = await proximaPergunta({ relato: 'o pix não funciona no celular', perfil: 'atendente', historico: [] }, ia);
  assert.equal(resposta.ia.modo, 'demo');
  assert.equal(resposta.ia.motivo, 'falha_na_ia');
  assert.ok(['perguntar', 'concluir'].includes(resposta.acao));
});

test('no limite de uso (429), não insiste: pausa a IA real e usa o demo', async () => {
  let chamadas = 0;
  let relogio = 1000;
  const ia = criarIA({
    principal: {
      nome: 'falsa',
      analisarEntrevista: async () => {
        chamadas++;
        const erro = new Error('quota exceeded');
        erro.status = 429;
        throw erro;
      },
    },
    log: { warn() {} },
    agora: () => relogio,
  });
  const pedido = { relato: 'o pix não funciona', perfil: 'comprador', historico: [] };

  const primeira = await ia.analisarEntrevista(pedido);
  assert.equal(chamadas, 1, 'não tenta de novo depois de um 429');
  assert.equal(primeira.ia.motivo, 'limite_de_uso');

  await ia.analisarEntrevista(pedido);
  assert.equal(chamadas, 1, 'durante a pausa, nem chama a IA real');

  relogio += 31000; // passa o tempo da pausa
  await ia.analisarEntrevista(pedido);
  assert.equal(chamadas, 2, 'depois da pausa, volta a tentar a IA real');
});

test('campos vazios viram "não informado" e entram nas lacunas', () => {
  const relatorio = normalizar({
    resultado_esperado: '', resultado_obtido: 'fica carregando', mensagem_de_erro: '   ',
    ambiente: { dispositivo: '', sistema: '', navegador: '', app_ou_site: '' },
    frequencia: 'sempre', abrangencia: 'nao_informado',
  });
  assert.equal(relatorio.mensagem_de_erro, 'não informado');
  assert.deepEqual(calcularLacunas(relatorio), ['resultado_esperado', 'mensagem_de_erro', 'ambiente', 'abrangencia']);
});

test('um ID de duplicado inventado pela IA é descartado', async () => {
  const ia = criarIA({
    principal: {
      nome: 'falsa',
      analisarEntrevista: async () => { throw new Error('não usado'); },
      gerarRelatorio: async () => ({
        titulo: 'Pix não carrega', area: 'checkout_pagamento', passos_para_reproduzir: ['Gerar Pix'],
        resultado_esperado: '', resultado_obtido: 'carregando', mensagem_de_erro: '',
        ambiente: { dispositivo: 'celular', sistema: '', navegador: '', app_ou_site: '' },
        frequencia: 'sempre', abrangencia: 'varios_usuarios',
        gravidade_sugerida: { nivel: 'critica', justificativa: 'Impede pagamento.' },
      }),
      buscarDuplicado: async () => ({ bug_id: 'BUG-999', confianca: 'alta', justificativa: 'inventado' }),
    },
    log: { warn() {} },
  });
  const bugs = [{ id: 'BUG-104', titulo: 'QR Code do Pix não carrega', area: 'checkout_pagamento', resumo: '', ambiente: '' }];
  const relatorio = await gerarRelatorio({ relato: 'pix não funciona', perfil: 'atendente', historico: [] }, ia, bugs);
  assert.equal(relatorio.possivel_duplicado, null);
  assert.equal(relatorio.ia.modo, 'real');
});
