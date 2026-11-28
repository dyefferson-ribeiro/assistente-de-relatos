// Roda os 3 cenários da demo de ponta a ponta, com a IA configurada no .env.
// Uso: npm run cenarios
// As respostas do "cliente" são simuladas por campo: se a IA perguntar algo
// que o cliente não sabe, ele responde "não sei".

import { montarApp } from '../server/montar.js';

const CENARIOS = [
  {
    nome: 'Cenário 1: comprador com problema no Pix',
    relato: 'cliente disse que o pix não funciona',
    perfil: 'comprador',
    respostas: {
      resultado_obtido: 'na hora de gerar o QR Code fica carregando e não aparece nada',
      onde_aconteceu: 'no final da compra, depois de escolher Pix',
      ambiente: 'pelo celular, um Android, no site mesmo',
      mensagem_de_erro: 'não apareceu nenhuma mensagem',
      abrangencia: 'disse que a irmã dela também tentou e não conseguiu',
      frequencia: 'tentou três vezes e foi sempre igual',
      detalhe_da_area: 'Pix',
    },
  },
  {
    nome: 'Cenário 2: creator com venda sumida',
    relato: 'minha venda sumiu',
    perfil: 'creator',
    respostas: {
      resultado_obtido: 'um seguidor comprou pelo meu link e a venda não aparece no meu painel',
      onde_aconteceu: 'no painel de vendas do creator',
      ambiente: 'ele clicou no link pelo celular, mas acho que terminou a compra no computador',
      detalhe_da_area: 'link do curso de fotografia, a venda foi ontem à noite',
      mensagem_de_erro: 'nenhuma mensagem',
    },
  },
  {
    nome: 'Cenário 3: comprador que não sabe responder',
    relato: 'não consigo ver a aula',
    perfil: 'comprador',
    respostas: {},
  },
];

async function main() {
  const servidor = montarApp().listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  const base = `http://localhost:${servidor.address().port}/api`;

  const post = async (rota, corpo) => {
    const resposta = await fetch(base + rota, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    return resposta.json();
  };

  const saude = await (await fetch(`${base}/saude`)).json();
  console.log(`IA configurada: ${saude.ia.provedor} ${saude.ia.modelo ?? ''} (${saude.ia.modo})`);

  for (const cenario of CENARIOS) {
    console.log(`\n=== ${cenario.nome}`);
    console.log(`Cliente: "${cenario.relato}"`);
    const historico = [];

    for (;;) {
      const inicio = Date.now();
      const passo = await post('/entrevista/proxima', { relato: cenario.relato, perfil: cenario.perfil, historico });
      const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
      if (passo.acao === 'concluir') {
        console.log(`  [${segundos}s · ${passo.ia.modo}] IA: concluir`);
        break;
      }
      const resposta = cenario.respostas[passo.campo_alvo];
      const rapidas = passo.respostas_rapidas.length ? ` [${passo.respostas_rapidas.join(' | ')}]` : '';
      console.log(`  [${segundos}s · ${passo.ia.modo}] Pergunte ao cliente (${passo.campo_alvo}): ${passo.pergunta}${rapidas}`);
      console.log(`      Cliente: ${resposta ?? '(não sabe)'}`);
      historico.push({ pergunta: passo.pergunta, campo_alvo: passo.campo_alvo, resposta: resposta ?? '', nao_sei: !resposta });
    }

    const inicio = Date.now();
    const relatorio = await post('/relatorios', { relato: cenario.relato, perfil: cenario.perfil, historico });
    const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
    console.log(`  --- Relatório [${segundos}s · ${relatorio.ia.modo}]`);
    console.log(`  Título: ${relatorio.titulo}`);
    console.log(`  Área: ${relatorio.area} · Gravidade: ${relatorio.gravidade_sugerida.nivel} (${relatorio.gravidade_sugerida.justificativa})`);
    console.log(`  Passos: ${relatorio.passos_para_reproduzir.join(' → ')}`);
    console.log(`  Esperado: ${relatorio.resultado_esperado} · Obtido: ${relatorio.resultado_obtido}`);
    console.log(`  Ambiente: ${Object.values(relatorio.ambiente).join(', ')}`);
    console.log(`  Lacunas: ${relatorio.lacunas.join(', ') || 'nenhuma'}`);
    const dup = relatorio.possivel_duplicado;
    console.log(`  Duplicado: ${dup ? `${dup.bug_id} (${dup.confianca}): ${dup.justificativa}` : 'nenhum'}`);
  }

  servidor.close();
}

main();
