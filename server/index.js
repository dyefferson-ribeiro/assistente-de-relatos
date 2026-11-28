// Servidor local para desenvolvimento: npm run server

import { montarApp, config } from './montar.js';

const app = montarApp();

app.listen(config.porta, () => {
  console.log(`API rodando em http://localhost:${config.porta}/api/saude`);
});
