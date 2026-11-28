// Testes da API de ponta a ponta, no modo demo (sem chamar nenhuma IA externa).
// Sobe o servidor numa porta livre, faz pedidos HTTP de verdade e confere as respostas.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { montarApp } from '../server/montar.js';

let servidor;
let base;

before(async () => {
  // Força o modo demo: os testes não devem depender da internet nem gastar a cota do Gemini.
  servidor = montarApp({ iaProvedor: 'demo' }).listen(0); // porta 0 = o sistema escolhe uma porta livre
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://localhost:${servidor.address().port}/api`;
});

after(() => servidor.close());

async function post(rota, corpo) {
  const resposta = await fetch(`${base}${rota}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  return { status: resposta.status, corpo: await resposta.json() };
}

test('GET /api/saude responde que está tudo bem', async () => {
  const resposta = await fetch(`${base}/saude`);
  const corpo = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.equal(corpo.ok, true);
});

test('um relato vazio é recusado com erro 400', async () => {
  const { status, corpo } = await post('/entrevista/proxima', { relato: '' });
  assert.equal(status, 400);
  assert.equal(corpo.detalhes[0].campo, 'relato');
});

test('uma rota que não existe devolve 404', async () => {
  const resposta = await fetch(`${base}/nao-existe`);
  assert.equal(resposta.status, 404);
});

test('cenário 1 da demo: entrevista do Pix até o relatório, encontrando o BUG-104', async () => {
  const relato = 'cliente disse que o pix não funciona';
  const historico = [];
  const respostasDoAtendente = {
    resultado_obtido: 'na hora de gerar o QR Code fica carregando e não aparece',
    ambiente: 'celular android, no chrome',
    mensagem_de_erro: 'não apareceu mensagem',
    abrangencia: 'vários clientes reclamaram',
    frequencia: 'sempre',
    resultado_esperado: 'aparecer o QR Code',
  };

  let passo;
  for (let i = 0; i < 6; i++) {
    passo = (await post('/entrevista/proxima', { relato, perfil: 'atendente', historico })).corpo;
    if (passo.acao === 'concluir') break;
    historico.push({
      pergunta: passo.pergunta,
      campo_alvo: passo.campo_alvo,
      resposta: respostasDoAtendente[passo.campo_alvo] || 'não sei',
      nao_sei: !respostasDoAtendente[passo.campo_alvo],
    });
  }

  assert.equal(passo.acao, 'concluir');
  assert.ok(historico.length <= 5, 'nunca passa de 5 perguntas');

  const { status, corpo: relatorio } = await post('/relatorios', { relato, perfil: 'atendente', historico });
  assert.equal(status, 200);
  assert.equal(relatorio.area, 'checkout_pagamento');
  assert.equal(relatorio.ambiente.sistema, 'Android');
  assert.equal(relatorio.gravidade_sugerida.nivel, 'critica');
  assert.equal(relatorio.possivel_duplicado?.bug_id, 'BUG-104');
  assert.equal(relatorio.ia.modo, 'demo');
});
