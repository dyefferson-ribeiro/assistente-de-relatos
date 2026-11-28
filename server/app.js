// As rotas da API. Este arquivo só recebe pedidos, valida e chama as regras.
// Ele recebe a IA e os bugs "de fora" (injeção de dependência): assim os testes
// conseguem trocar a IA real por uma falsa.

import express from 'express';
import { PedidoEntrevista, listarErros } from './dominio/esquemas.js';
import { proximaPergunta } from './dominio/entrevista.js';
import { gerarRelatorio } from './dominio/relatorio.js';

export function criarApp({ ia, bugsAbertos, configuracao = null }) {
  const app = express();

  // Aceita JSON de até 20 KB: o suficiente para um relato, e protege contra abusos.
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/saude', (req, res) => {
    res.json({ ok: true, ia: ia.status(), configuracao });
  });

  app.get('/api/bugs-abertos', (req, res) => {
    res.json({ bugs: bugsAbertos });
  });

  app.post('/api/entrevista/proxima', async (req, res) => {
    const validacao = PedidoEntrevista.safeParse(req.body);
    if (!validacao.success) {
      return res.status(400).json({ erro: 'Pedido inválido.', detalhes: listarErros(validacao.error) });
    }
    res.json(await proximaPergunta(validacao.data, ia));
  });

  app.post('/api/relatorios', async (req, res) => {
    const validacao = PedidoEntrevista.safeParse(req.body);
    if (!validacao.success) {
      return res.status(400).json({ erro: 'Pedido inválido.', detalhes: listarErros(validacao.error) });
    }
    res.json(await gerarRelatorio(validacao.data, ia, bugsAbertos));
  });

  // Qualquer outra rota /api que não existe.
  app.use('/api', (req, res) => {
    res.status(404).json({ erro: 'Rota não encontrada.' });
  });

  // Tratamento central de erros. O Express 5 encaminha para cá os erros
  // das funções async automaticamente.
  app.use((erro, req, res, next) => {
    if (erro.type === 'entity.parse.failed') {
      return res.status(400).json({ erro: 'O corpo do pedido não é um JSON válido.' });
    }
    if (erro.type === 'entity.too.large') {
      return res.status(413).json({ erro: 'O texto enviado é grande demais.' });
    }
    console.error('[erro]', erro);
    // Nunca devolvemos detalhes internos do erro para o navegador.
    res.status(500).json({ erro: 'Algo deu errado. Tente de novo.' });
  });

  return app;
}
