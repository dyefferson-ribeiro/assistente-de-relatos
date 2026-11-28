// Configurações do servidor, lidas das variáveis de ambiente.
// Localmente elas vêm do arquivo .env; na hospedagem (Vercel), do painel do site.

try {
  // Função nativa do Node (sem biblioteca extra) que carrega o arquivo .env.
  process.loadEnvFile();
} catch {
  // Sem .env (por exemplo, na Vercel): seguimos só com as variáveis do sistema.
}

export const config = {
  porta: Number(process.env.PORT) || 3001,

  // Qual IA usar: "gemini" (real) ou "demo" (regras, sem custo e sem chave).
  iaProvedor: process.env.IA_PROVEDOR || 'demo',

  // A chave NUNCA aparece no código: ela vem do ambiente.
  geminiChave: process.env.GEMINI_API_KEY || '',
  geminiModelo: process.env.GEMINI_MODEL || '',
};
