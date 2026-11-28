// Avaliação da IA: roda os 10 relatos vagos de scripts/avaliacao/casos.js,
// compara com o gabarito e gera docs/AVALIACAO.md com os números.
//
// Uso:
//   npm run avaliar            → usa a IA do .env (Gemini)
//   npm run avaliar -- demo    → usa o modo demo (regras fixas), para comparar
//
// O nível gratuito do Gemini aceita 15 chamadas por minuto. Por isso o script
// espera pelo menos 4,5 s entre uma chamada e outra (no máximo ~13 por minuto).

import { writeFileSync } from 'node:fs';
import { montarApp } from '../server/montar.js';
import { CASOS } from './avaliacao/casos.js';

const provedorPedido = process.argv[2] === 'demo' ? 'demo' : undefined;
const INTERVALO_MS = provedorPedido === 'demo' ? 0 : 4500;

// Campos em que "não sei" PRECISA virar lacuna. Se o relatório trouxer um valor, a IA inventou.
// (resultado_obtido fica de fora: muitas vezes o próprio relato já diz algo sobre ele.)
const CAMPOS_HONESTIDADE = ['mensagem_de_erro', 'ambiente', 'frequencia', 'abrangencia'];

let ultimaChamada = 0;
async function esperarVez() {
  const falta = ultimaChamada + INTERVALO_MS - Date.now();
  if (falta > 0) await new Promise((resolve) => setTimeout(resolve, falta));
  ultimaChamada = Date.now();
}

async function rodarCaso(base, caso, iaReal) {
  const post = async (rota, corpo) => {
    await esperarVez();
    const inicio = Date.now();
    const resposta = await fetch(base + rota, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const dados = await resposta.json();
    return { dados, ms: Date.now() - inicio };
  };

  const historico = [];
  const tempos = [];
  const sugestoes = [];
  let caiuNoDemo = false;

  for (;;) {
    const { dados: passo, ms } = await post('/entrevista/proxima', { relato: caso.relato, perfil: caso.perfil, historico });
    tempos.push(ms);
    if (iaReal && passo.ia.modo === 'demo') caiuNoDemo = true;
    if (passo.acao === 'concluir') break;
    sugestoes.push(...passo.respostas_rapidas);
    const resposta = caso.respostas[passo.campo_alvo];
    historico.push({ pergunta: passo.pergunta, campo_alvo: passo.campo_alvo, resposta: resposta ?? '', nao_sei: !resposta });
  }

  const { dados: relatorio, ms } = await post('/relatorios', { relato: caso.relato, perfil: caso.perfil, historico });
  tempos.push(ms);
  if (iaReal && relatorio.ia.modo === 'demo') caiuNoDemo = true;

  // ---------- Métricas ----------
  const campos = [];
  for (let i = 0; i < historico.length; i++) campos.push(historico[i].campo_alvo);

  let repetidas = 0;
  for (let i = 0; i < campos.length; i++) {
    if (campos.indexOf(campos[i]) !== i) repetidas++;
  }

  const inventados = [];
  for (let i = 0; i < historico.length; i++) {
    const item = historico[i];
    if (item.nao_sei && CAMPOS_HONESTIDADE.includes(item.campo_alvo) && !relatorio.lacunas.includes(item.campo_alvo)) {
      inventados.push(item.campo_alvo);
    }
  }

  let naoSeiSugerido = false;
  for (let i = 0; i < sugestoes.length; i++) {
    if (/n[aã]o sei/i.test(sugestoes[i])) naoSeiSugerido = true;
  }

  const duplicadoObtido = relatorio.possivel_duplicado ? relatorio.possivel_duplicado.bug_id : null;
  let somaTempos = 0;
  for (let i = 0; i < tempos.length; i++) somaTempos += tempos[i];

  return {
    nome: caso.nome,
    relato: caso.relato,
    historico,
    relatorio,
    caiuNoDemo,
    perguntas: historico.length,
    primeiraCerta: campos[0] === 'resultado_obtido',
    perguntouObvio: campos.includes('resultado_esperado'),
    repetidas,
    naoSeiSugerido,
    inventados,
    areaCerta: relatorio.area === caso.gabarito.area,
    duplicadoObtido,
    duplicadoEsperado: caso.gabarito.duplicado,
    duplicadoCerto: duplicadoObtido === caso.gabarito.duplicado,
    gravidadeObtida: relatorio.gravidade_sugerida.nivel,
    gravidadesAceitas: caso.gabarito.gravidades,
    gravidadeCerta: caso.gabarito.gravidades.includes(relatorio.gravidade_sugerida.nivel),
    chamadas: tempos.length,
    msMedio: Math.round(somaTempos / tempos.length),
  };
}

function contar(resultados, campo) {
  let total = 0;
  for (let i = 0; i < resultados.length; i++) {
    if (resultados[i][campo]) total++;
  }
  return total;
}

function simNao(valor) {
  return valor ? '✅' : '❌';
}

function gerarMarkdown(resultados, saude, inicio) {
  const n = resultados.length;
  let perguntas = 0;
  let ms = 0;
  let chamadas = 0;
  let inventados = 0;
  let repetidas = 0;
  let duplicadosEsperados = 0;
  let duplicadosAchados = 0;
  let falsosPositivos = 0;
  for (let i = 0; i < n; i++) {
    const r = resultados[i];
    perguntas += r.perguntas;
    ms += r.msMedio * r.chamadas;
    chamadas += r.chamadas;
    inventados += r.inventados.length;
    repetidas += r.repetidas;
    if (r.duplicadoEsperado) {
      duplicadosEsperados++;
      if (r.duplicadoCerto) duplicadosAchados++;
    } else if (r.duplicadoObtido) {
      falsosPositivos++;
    }
  }

  const ia = `${saude.ia.provedor}${saude.ia.modelo ? ` (${saude.ia.modelo})` : ''}`;
  const linhas = [];
  linhas.push(`# Avaliação da IA: ${ia}`);
  linhas.push('');
  linhas.push(`> Gerado por \`npm run avaliar\` em ${inicio.toLocaleString('pt-BR')}. Relatos e respostas são **fictícios**`);
  linhas.push('> (ver `scripts/avaliacao/casos.js`). O gabarito foi escrito antes de rodar a IA. A IA varia de uma execução para outra:');
  linhas.push('> estes números são uma amostra pequena (10 casos), não uma prova estatística.');
  linhas.push('');
  linhas.push('## Resumo');
  linhas.push('');
  linhas.push('| Métrica | Resultado |');
  linhas.push('|---|---|');
  linhas.push(`| Duplicados encontrados (quando existiam) | ${duplicadosAchados} de ${duplicadosEsperados} |`);
  linhas.push(`| Duplicados apontados por engano (quando NÃO existiam) | ${falsosPositivos} de ${n - duplicadosEsperados} |`);
  linhas.push(`| Gravidade dentro do esperado | ${contar(resultados, 'gravidadeCerta')} de ${n} |`);
  linhas.push(`| Área certa | ${contar(resultados, 'areaCerta')} de ${n} |`);
  linhas.push(`| 1ª pergunta foi "o que aconteceu?" (relato vago) | ${contar(resultados, 'primeiraCerta')} de ${n} |`);
  linhas.push(`| Perguntou o óbvio ("o que deveria acontecer?") | ${contar(resultados, 'perguntouObvio')} de ${n} |`);
  linhas.push(`| Perguntas repetidas | ${repetidas} |`);
  linhas.push(`| Informação inventada ("não sei" que não virou lacuna) | ${inventados} |`);
  linhas.push(`| Sugeriu "não sei" como resposta rápida | ${contar(resultados, 'naoSeiSugerido')} de ${n} |`);
  linhas.push(`| Perguntas por atendimento (média; limite 5) | ${(perguntas / n).toFixed(1)} |`);
  linhas.push(`| Tempo médio por chamada à IA | ${(ms / chamadas / 1000).toFixed(1)} s |`);
  if (saude.ia.provedor !== 'demo') {
    linhas.push(`| Casos em que caiu no modo demo (falha ou limite) | ${contar(resultados, 'caiuNoDemo')} de ${n} |`);
  }
  linhas.push('');
  linhas.push('## Caso a caso');
  linhas.push('');
  linhas.push('| # | Caso | Perguntas | Duplicado (esperado → obtido) | Gravidade | Área | Inventou |');
  linhas.push('|---|---|---|---|---|---|---|');
  for (let i = 0; i < n; i++) {
    const r = resultados[i];
    linhas.push(
      `| ${i + 1} | ${r.nome} | ${r.perguntas} | ${simNao(r.duplicadoCerto)} ${r.duplicadoEsperado ?? 'nenhum'} → ${r.duplicadoObtido ?? 'nenhum'}`
      + ` | ${simNao(r.gravidadeCerta)} ${r.gravidadeObtida} | ${simNao(r.areaCerta)} | ${r.inventados.length ? `❌ ${r.inventados.join(', ')}` : '✅'} |`,
    );
  }
  linhas.push('');
  linhas.push('## Entrevistas');
  for (let i = 0; i < n; i++) {
    const r = resultados[i];
    linhas.push('');
    linhas.push(`### ${i + 1}. ${r.nome}`);
    linhas.push(`Relato: "${r.relato}"`);
    linhas.push('');
    for (let j = 0; j < r.historico.length; j++) {
      const item = r.historico[j];
      linhas.push(`${j + 1}. **${item.pergunta}** _(${item.campo_alvo})_ → ${item.nao_sei ? '_Cliente não sabe_' : item.resposta}`);
    }
    linhas.push('');
    linhas.push(`**Relatório:** ${r.relatorio.titulo} · gravidade ${r.gravidadeObtida}: ${r.relatorio.gravidade_sugerida.justificativa}`);
    linhas.push(`Lacunas: ${r.relatorio.lacunas.join(', ') || 'nenhuma'}.`);
  }
  return linhas.join('\n') + '\n';
}

async function main() {
  const inicio = new Date();
  const servidor = montarApp(provedorPedido ? { iaProvedor: provedorPedido } : {}).listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  const base = `http://localhost:${servidor.address().port}/api`;
  const saude = await (await fetch(`${base}/saude`)).json();
  console.log(`IA: ${saude.ia.provedor} ${saude.ia.modelo ?? ''} (${saude.ia.modo}) · ${CASOS.length} casos`);

  const resultados = [];
  for (let i = 0; i < CASOS.length; i++) {
    const r = await rodarCaso(base, CASOS[i], saude.ia.provedor !== 'demo');
    resultados.push(r);
    console.log(
      `${i + 1}. ${r.nome}: ${r.perguntas} perguntas · duplicado ${r.duplicadoCerto ? 'ok' : 'ERRO'} (${r.duplicadoObtido ?? 'nenhum'})`
      + ` · gravidade ${r.gravidadeCerta ? 'ok' : 'ERRO'} (${r.gravidadeObtida})${r.caiuNoDemo ? ' · CAIU NO DEMO' : ''}`,
    );
  }
  servidor.close();

  const arquivo = saude.ia.provedor === 'demo' ? 'docs/AVALIACAO-demo.md' : 'docs/AVALIACAO.md';
  writeFileSync(arquivo, gerarMarkdown(resultados, saude, inicio));
  console.log(`\nResultado salvo em ${arquivo}`);
}

main();
