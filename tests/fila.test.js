// Testes das regras da fila do QA (agrupar e ordenar). Rodar com: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarFila, aplicarDecisao } from '../src/fila.js';
import { criarExemplos } from '../src/dados/exemplos.js';

const AGORA = new Date('2026-11-28T15:00:00');

function relato(id, nivel, criadoEm, duplicado = null, exemplo = false) {
  return {
    id,
    criado_em: criadoEm,
    gravidade_sugerida: { nivel },
    possivel_duplicado: duplicado,
    qa: { status: 'novo', reproduziu: null },
    exemplo,
  };
}

function duplicadoDe(bugId, decisao, vinculados = 6) {
  return { bug_id: bugId, titulo: `Título do ${bugId}`, relatos_vinculados: vinculados, decisao_humana: decisao };
}

test('ordena por gravidade e, no empate, o mais recente primeiro', () => {
  const fila = montarFila([
    relato('A', 'baixa', '2026-11-28T10:00:00'),
    relato('B', 'alta', '2026-11-28T09:00:00'),
    relato('C', 'critica', '2026-11-27T09:00:00'),
    relato('D', 'alta', '2026-11-28T11:00:00'),
  ], AGORA);
  assert.deepEqual(fila.map((item) => item.chave), ['C', 'D', 'B', 'A']);
});

test('só agrupa duplicados CONFIRMADOS; pendentes e rejeitados ficam sozinhos', () => {
  const fila = montarFila([
    relato('A', 'alta', '2026-11-28T10:00:00', duplicadoDe('BUG-104', 'confirmado')),
    relato('B', 'alta', '2026-11-28T11:00:00', duplicadoDe('BUG-104', 'confirmado')),
    relato('C', 'alta', '2026-11-28T12:00:00', duplicadoDe('BUG-104', 'pendente')),
    relato('D', 'alta', '2026-11-28T08:00:00', duplicadoDe('BUG-104', 'rejeitado')),
  ], AGORA);
  const grupos = fila.filter((item) => item.tipo === 'grupo');
  assert.equal(grupos.length, 1);
  assert.deepEqual(grupos[0].relatorios.map((r) => r.id), ['A', 'B']);
  assert.equal(fila.length, 3); // o grupo + C + D
});

test('o grupo usa a gravidade mais alta e conta os relatos de hoje', () => {
  const [grupo] = montarFila([
    relato('A', 'media', '2026-11-28T10:00:00', duplicadoDe('BUG-104', 'confirmado')),
    relato('B', 'critica', '2026-11-26T10:00:00', duplicadoDe('BUG-104', 'confirmado')),
  ], AGORA);
  assert.equal(grupo.gravidade, 'critica');
  assert.equal(grupo.hoje, 1);
  assert.equal(grupo.criado_em, '2026-11-28T10:00:00');
});

test('total = vinculados antes + relatos novos (exemplos já estão nos vinculados)', () => {
  const [grupo] = montarFila([
    relato('EX1', 'alta', '2026-11-28T10:00:00', duplicadoDe('BUG-104', 'confirmado', 6), true),
    relato('EX2', 'alta', '2026-11-28T09:00:00', duplicadoDe('BUG-104', 'confirmado', 6), true),
    relato('NOVO', 'alta', '2026-11-28T14:00:00', duplicadoDe('BUG-104', 'confirmado', 6)),
  ], AGORA);
  assert.equal(grupo.total, 7);
  assert.equal(grupo.fora_da_fila, 4);
});

test('aplicarDecisao não altera o relatório original', () => {
  const original = relato('A', 'alta', '2026-11-28T10:00:00', duplicadoDe('BUG-104', 'pendente'));
  const decidido = aplicarDecisao(original, { duplicado: 'confirmado', reproduziu: true });
  assert.equal(original.possivel_duplicado.decisao_humana, 'pendente');
  assert.equal(original.qa.reproduziu, null);
  assert.equal(decidido.possivel_duplicado.decisao_humana, 'confirmado');
  assert.equal(decidido.qa.reproduziu, true);
});

test('os exemplos fictícios montam uma fila válida, com o BUG-104 agrupado', () => {
  const fila = montarFila(criarExemplos(AGORA.getTime()), AGORA);
  const grupo = fila.find((item) => item.tipo === 'grupo');
  assert.equal(grupo.bug_id, 'BUG-104');
  assert.equal(grupo.total, 6); // os 6 vinculados de data/bugs-abertos.json
  assert.equal(fila[0].gravidade, 'critica');
});
