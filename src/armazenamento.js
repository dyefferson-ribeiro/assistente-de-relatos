// Guarda os relatórios enviados ao QA no navegador (localStorage).
// No protótipo isso basta; num sistema real seria um banco de dados.
// Tudo fica dentro de try/catch: em janela anônima o localStorage pode falhar,
// e o app não pode quebrar por isso.

const CHAVE = 'relatos-qa-v1';

export function listarRelatorios() {
  try {
    const texto = localStorage.getItem(CHAVE);
    return texto ? JSON.parse(texto) : [];
  } catch {
    return [];
  }
}

export function salvarRelatorio(relatorio) {
  const relatorios = listarRelatorios();
  relatorios.unshift(relatorio); // o mais novo primeiro
  try {
    localStorage.setItem(CHAVE, JSON.stringify(relatorios));
  } catch {
    // Sem espaço ou bloqueado: o relatório só não fica salvo.
  }
  return relatorios;
}
