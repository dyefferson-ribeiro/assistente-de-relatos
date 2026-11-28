// Funções que conversam com o backend. As telas nunca chamam fetch direto:
// assim, se a API mudar, só este arquivo muda.

async function post(rota, corpo) {
  const resposta = await fetch(`/api${rota}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dados.erro || 'Algo deu errado. Tente de novo.');
  }
  return dados;
}

// Recebe { relato, perfil, historico } e devolve a próxima pergunta (ou "concluir").
export function pedirProximaPergunta(pedido) {
  return post('/entrevista/proxima', pedido);
}

// Recebe { relato, perfil, historico } e devolve o relatório estruturado.
export function gerarRelatorio(pedido) {
  return post('/relatorios', pedido);
}
