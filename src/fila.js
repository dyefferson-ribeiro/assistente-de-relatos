// Regras da fila do QA, separadas da tela para poderem ser testadas (tests/fila.test.js).
//
// 1. Relatos que o QA CONFIRMOU como duplicados do mesmo bug viram um GRUPO.
// 2. Os demais aparecem sozinhos (inclusive os com duplicado "pendente" ou "rejeitado").
// 3. A fila é ordenada por gravidade (crítica primeiro) e, no empate, pelo mais recente.

const PESO_GRAVIDADE = { critica: 0, alta: 1, media: 2, baixa: 3 };

function pesoDe(nivel) {
  return PESO_GRAVIDADE[nivel] ?? 4;
}

function mesmoDia(dataA, dataB) {
  return dataA.getFullYear() === dataB.getFullYear()
    && dataA.getMonth() === dataB.getMonth()
    && dataA.getDate() === dataB.getDate();
}

function grupoConfirmado(relatorio) {
  const duplicado = relatorio.possivel_duplicado;
  return duplicado && duplicado.decisao_humana === 'confirmado' ? duplicado.bug_id : null;
}

// Junta os relatos de um bug num item só.
function criarGrupo(bugId, relatorios, agora) {
  let maisGrave = relatorios[0].gravidade_sugerida.nivel;
  let maisRecente = relatorios[0].criado_em;
  let vinculadosAntes = 0;
  let novos = 0; // relatos enviados durante o uso do protótipo (os exemplos já estão nos vinculados)
  let hoje = 0;
  let titulo = '';

  for (let i = 0; i < relatorios.length; i++) {
    const relatorio = relatorios[i];
    const duplicado = relatorio.possivel_duplicado;
    if (pesoDe(relatorio.gravidade_sugerida.nivel) < pesoDe(maisGrave)) {
      maisGrave = relatorio.gravidade_sugerida.nivel;
    }
    if (relatorio.criado_em > maisRecente) {
      maisRecente = relatorio.criado_em;
    }
    if (duplicado.relatos_vinculados > vinculadosAntes) {
      vinculadosAntes = duplicado.relatos_vinculados;
    }
    if (!relatorio.exemplo) {
      novos++;
    }
    if (mesmoDia(new Date(relatorio.criado_em), agora)) {
      hoje++;
    }
    titulo = duplicado.titulo;
  }

  const total = vinculadosAntes + novos;
  return {
    tipo: 'grupo',
    chave: `grupo:${bugId}`,
    bug_id: bugId,
    titulo,
    gravidade: maisGrave,
    criado_em: maisRecente,
    relatorios,
    total,
    hoje,
    // Quantos relatos do total não estão na fila deste protótipo (vieram antes dele).
    fora_da_fila: Math.max(total - relatorios.length, 0),
  };
}

export function montarFila(relatorios, agora = new Date()) {
  const porBug = {};
  const ordemDosBugs = [];
  const itens = [];

  for (let i = 0; i < relatorios.length; i++) {
    const relatorio = relatorios[i];
    const bugId = grupoConfirmado(relatorio);
    if (bugId) {
      if (!porBug[bugId]) {
        porBug[bugId] = [];
        ordemDosBugs.push(bugId);
      }
      porBug[bugId].push(relatorio);
    } else {
      itens.push({
        tipo: 'relato',
        chave: relatorio.id,
        gravidade: relatorio.gravidade_sugerida.nivel,
        criado_em: relatorio.criado_em,
        relatorio,
      });
    }
  }

  for (let i = 0; i < ordemDosBugs.length; i++) {
    const bugId = ordemDosBugs[i];
    itens.push(criarGrupo(bugId, porBug[bugId], agora));
  }

  itens.sort((a, b) => {
    const diferenca = pesoDe(a.gravidade) - pesoDe(b.gravidade);
    if (diferenca !== 0) return diferenca;
    return a.criado_em < b.criado_em ? 1 : -1; // mais recente primeiro
  });
  return itens;
}

// Devolve uma cópia do relatório com as mudanças do QA (não altera o original).
export function aplicarDecisao(relatorio, decisao) {
  const copia = { ...relatorio, qa: { ...relatorio.qa } };
  if (decisao.duplicado && copia.possivel_duplicado) {
    copia.possivel_duplicado = { ...copia.possivel_duplicado, decisao_humana: decisao.duplicado };
  }
  if (decisao.reproduziu !== undefined) {
    copia.qa.reproduziu = decisao.reproduziu;
  }
  copia.qa.status = 'em_analise';
  return copia;
}
