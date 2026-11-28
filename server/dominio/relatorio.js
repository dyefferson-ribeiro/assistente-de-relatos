// Monta o relatório final que vai para a fila do QA.

import { randomUUID } from 'node:crypto';
import { NAO_INFORMADO } from './checklist.js';

// Campos de texto que, se vierem vazios, viram "não informado".
const CAMPOS_TEXTO = ['resultado_esperado', 'resultado_obtido', 'mensagem_de_erro'];
const CAMPOS_AMBIENTE = ['dispositivo', 'sistema', 'navegador', 'app_ou_site'];

function ouNaoInformado(valor) {
  return valor && valor.trim() ? valor.trim() : NAO_INFORMADO;
}

export function normalizar(relatorioIa) {
  const relatorio = structuredClone(relatorioIa);
  for (const campo of CAMPOS_TEXTO) {
    relatorio[campo] = ouNaoInformado(relatorio[campo]);
  }
  for (const campo of CAMPOS_AMBIENTE) {
    relatorio.ambiente[campo] = ouNaoInformado(relatorio.ambiente[campo]);
  }
  return relatorio;
}

// A lista de lacunas é calculada pelo código, não pela IA: assim ela é sempre confiável.
export function calcularLacunas(relatorio) {
  const lacunas = CAMPOS_TEXTO.filter((campo) => relatorio[campo] === NAO_INFORMADO);

  const ambienteVazio = CAMPOS_AMBIENTE.every((campo) => relatorio.ambiente[campo] === NAO_INFORMADO);
  if (ambienteVazio) lacunas.push('ambiente');

  if (relatorio.frequencia === 'nao_informado') lacunas.push('frequencia');
  if (relatorio.abrangencia === 'nao_informado') lacunas.push('abrangencia');

  return lacunas;
}

export async function gerarRelatorio(pedido, ia, bugsAbertos) {
  const { relato, perfil, historico } = pedido;

  const { dados: base, ia: infoRelatorio } = await ia.gerarRelatorio({ relato, perfil, historico });
  const relatorio = normalizar(base);

  const { dados: duplicado, ia: infoDuplicado } = await ia.buscarDuplicado({ relatorio, historico, bugs: bugsAbertos });

  // Proteção: a IA pode citar um ID que não existe. Nesse caso, ignoramos a sugestão.
  const bugEncontrado = bugsAbertos.find((bug) => bug.id === duplicado.bug_id);

  return {
    id: `REL-${randomUUID().slice(0, 8).toUpperCase()}`,
    criado_em: new Date().toISOString(),
    relato_original: relato,
    perfil_do_cliente: perfil,
    ...relatorio,
    lacunas: calcularLacunas(relatorio),
    possivel_duplicado: bugEncontrado
      ? {
          bug_id: bugEncontrado.id,
          titulo: bugEncontrado.titulo,
          relatos_vinculados: bugEncontrado.relatos_vinculados ?? 0,
          confianca: duplicado.confianca,
          justificativa: duplicado.justificativa,
          decisao_humana: 'pendente',
        }
      : null,
    entrevista: historico.map(({ pergunta, resposta, nao_sei }) => ({
      pergunta,
      resposta: nao_sei ? 'Não sei' : resposta,
    })),
    qa: { status: 'novo', reproduziu: null, notas: '' },
    ia: {
      provedor: infoRelatorio.provedor,
      modo: infoRelatorio.modo === 'real' && infoDuplicado.modo === 'real' ? 'real' : 'demo',
    },
  };
}
