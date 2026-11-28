// Configurações do servidor, lidas das variáveis de ambiente.
// Localmente elas vêm do arquivo .env; na hospedagem (Vercel), do painel do site.

try {
  // Função nativa do Node (sem biblioteca extra) que carrega o arquivo .env.
  process.loadEnvFile();
} catch {
  // Sem .env (por exemplo, na Vercel): seguimos só com as variáveis do sistema.
}

// Limpa o valor: tira espaços e aspas que às vezes vêm junto ao colar no painel da hospedagem.
function limpar(valor) {
  return (valor || '').trim().replace(/^["']|["']$/g, '').trim();
}

export const config = {
  porta: Number(process.env.PORT) || 3001,

  // Qual IA usar: "gemini" (real) ou "demo" (regras, sem custo e sem chave).
  iaProvedor: limpar(process.env.IA_PROVEDOR).toLowerCase() || 'demo',

  // A chave NUNCA aparece no código: ela vem do ambiente.
  geminiChave: limpar(process.env.GEMINI_API_KEY),
  geminiModelo: limpar(process.env.GEMINI_MODEL),
};
