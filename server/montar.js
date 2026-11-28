// Junta as peças: configuração + IA + dados. Usado pelo servidor local
// (server/index.js) e pela hospedagem (api/index.js).

import { config } from './config.js';
import { criarIA } from './ia/provedor.js';
import { criarIaGemini } from './ia/gemini.js';
import { criarApp } from './app.js';
import dadosBugs from '../data/bugs-abertos.json' with { type: 'json' };

// "iaProvedor" pode ser forçado (os testes usam "demo" para não gastar a cota da API).
export function montarApp({ iaProvedor = config.iaProvedor } = {}) {
  let principal = null;

  if (iaProvedor === 'gemini') {
    if (config.geminiChave && config.geminiModelo) {
      principal = criarIaGemini({ chave: config.geminiChave, modelo: config.geminiModelo });
    } else {
      console.warn('[ia] IA_PROVEDOR=gemini, mas falta GEMINI_API_KEY ou GEMINI_MODEL no .env. Usando o modo demo.');
    }
  }

  const ia = criarIA({ principal });

  // Diagnóstico para a rota /api/saude: diz SE a configuração chegou, sem nunca mostrar a chave.
  const configuracao = {
    ia_pedida: iaProvedor,
    tem_chave: Boolean(config.geminiChave),
    tem_modelo: Boolean(config.geminiModelo),
  };
  return criarApp({ ia, bugsAbertos: dadosBugs.bugs, configuracao });
}

export { config };
