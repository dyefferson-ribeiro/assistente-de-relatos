// Guarda os relatórios da fila do QA no navegador (localStorage).
// No protótipo isso basta; num sistema real seria um banco de dados.
// Tudo fica dentro de try/catch: em janela anônima o localStorage pode falhar,
// e o app não pode quebrar por isso.
//
// Na primeira visita, a fila começa com os relatos fictícios de exemplo,
// para o avaliador não encontrar uma tela vazia.

import { criarExemplos } from './dados/exemplos.js';

const CHAVE = 'relatos-qa-v2';

function gravar(relatorios) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(relatorios));
  } catch {
    // Sem espaço ou bloqueado: as mudanças só não ficam salvas.
  }
  return relatorios;
}

export function listarRelatorios() {
  try {
    const texto = localStorage.getItem(CHAVE);
    if (texto) return JSON.parse(texto);
  } catch {
    // Segue para os exemplos.
  }
  return gravar(criarExemplos());
}

export function salvarRelatorio(relatorio) {
  const relatorios = listarRelatorios();
  relatorios.unshift(relatorio); // o mais novo primeiro
  return gravar(relatorios);
}

export function atualizarRelatorio(atualizado) {
  const relatorios = listarRelatorios();
  for (let i = 0; i < relatorios.length; i++) {
    if (relatorios[i].id === atualizado.id) {
      relatorios[i] = atualizado;
    }
  }
  return gravar(relatorios);
}

// Volta a fila ao estado inicial da demonstração.
export function restaurarExemplos() {
  return gravar(criarExemplos());
}
