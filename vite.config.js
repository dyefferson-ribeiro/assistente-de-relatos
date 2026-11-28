// Configuração do Vite (o servidor de desenvolvimento do front-end).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Em desenvolvimento, o front (porta 5173) repassa as chamadas /api para o
    // backend (porta 3001). Assim o código do front sempre chama "/api/...",
    // igual vai funcionar na hospedagem.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
