// Entrada do backend na Vercel (uma "Vercel Function").
// Na hospedagem não existe app.listen: a Vercel recebe o pedido e chama o app Express.
// Localmente, quem liga o servidor é server/index.js. Os dois usam o mesmo montarApp().

import { montarApp } from '../server/montar.js';

export default montarApp();
