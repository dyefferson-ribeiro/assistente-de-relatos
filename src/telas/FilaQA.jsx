// Tela 2: a fila do QA.
// Esquerda: relatos e bugs agrupados, do mais grave ao menos grave.
// Direita: o item aberto (um relato ou um grupo de relatos do mesmo bug).
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Layers, RotateCcw } from 'lucide-react';
import { listarRelatorios, atualizarRelatorio, restaurarExemplos } from '../armazenamento.js';
import { montarFila, aplicarDecisao } from '../fila.js';
import { GRAVIDADES, tempoAtras } from '../rotulos.js';
import { DetalheRelatorio } from '../componentes/DetalheRelatorio.jsx';

function textoDoGrupo(grupo) {
  return `${grupo.total} relatos · ${grupo.hoje} hoje`;
}

function seloReproducao(relatorio) {
  if (relatorio.qa.reproduziu === true) return <span className="etiqueta etiqueta-sim">Reproduzido</span>;
  if (relatorio.qa.reproduziu === false) return <span className="etiqueta etiqueta-nao">Não reproduziu</span>;
  if (relatorio.possivel_duplicado?.decisao_humana === 'pendente') {
    return <span className="etiqueta etiqueta-info">Possível duplicado</span>;
  }
  return null;
}

export function FilaQA({ destaqueId }) {
  const [relatorios, setRelatorios] = useState(listarRelatorios);
  // O que está aberto à direita: o ID de um relato ou "grupo:BUG-104".
  const [aberto, setAberto] = useState(destaqueId || null);
  const detalheRef = useRef(null);

  const fila = montarFila(relatorios);
  const selecionado = aberto || fila[0]?.chave || null;

  // No celular, a lista e o detalhe ficam um embaixo do outro: rola até o detalhe ao abrir.
  useEffect(() => {
    if (aberto && window.matchMedia('(max-width: 760px)').matches) {
      detalheRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [aberto]);

  function decidir(relatorio, decisao) {
    setRelatorios(atualizarRelatorio(aplicarDecisao(relatorio, decisao)));
  }

  function recomecarDemonstracao() {
    setRelatorios(restaurarExemplos());
    setAberto(null);
  }

  // Descobre o que mostrar à direita.
  let grupoAberto = null;
  let relatorioAberto = null;
  let grupoDoRelatorio = null;
  for (let i = 0; i < fila.length; i++) {
    const item = fila[i];
    if (item.tipo === 'grupo' && item.chave === selecionado) grupoAberto = item;
    if (item.tipo === 'relato' && item.chave === selecionado) relatorioAberto = item.relatorio;
    if (item.tipo === 'grupo') {
      for (let j = 0; j < item.relatorios.length; j++) {
        if (item.relatorios[j].id === selecionado) {
          relatorioAberto = item.relatorios[j];
          grupoDoRelatorio = item;
        }
      }
    }
  }

  function itemAtivo(item) {
    if (item.tipo === 'relato') return item.chave === selecionado;
    return grupoAberto === item || grupoDoRelatorio === item;
  }

  return (
    <div className="fila">
      <section className="cartao lista" aria-label="Fila de relatos">
        <h2 className="titulo-cartao">Fila do QA <span className="contagem">{fila.length} itens</span></h2>
        <ul>
          {fila.map((item) => (
            <li key={item.chave}>
              <button
                type="button"
                className={itemAtivo(item) ? 'item-fila item-ativo' : 'item-fila'}
                aria-current={itemAtivo(item) ? 'true' : undefined}
                onClick={() => setAberto(item.chave)}
              >
                <span className="item-topo">
                  <span className={`selo selo-${item.gravidade}`}>{GRAVIDADES[item.gravidade]}</span>
                  {item.tipo === 'grupo' ? (
                    <span className="item-id"><Layers size={14} aria-hidden="true" /> {item.bug_id} · {textoDoGrupo(item)}</span>
                  ) : (
                    <span className="item-id">{item.relatorio.id} · {tempoAtras(item.criado_em)}</span>
                  )}
                </span>
                <span className="item-titulo">{item.tipo === 'grupo' ? item.titulo : item.relatorio.titulo}</span>
                {item.tipo === 'relato' && seloReproducao(item.relatorio)}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="link recomecar" onClick={recomecarDemonstracao}>
          <RotateCcw size={14} aria-hidden="true" /> Recomeçar demonstração
        </button>
      </section>

      <div ref={detalheRef} className="painel-detalhe">
        {grupoDoRelatorio && (
          <button type="button" className="link voltar" onClick={() => setAberto(`grupo:${grupoDoRelatorio.bug_id}`)}>
            <ChevronLeft size={16} aria-hidden="true" /> Voltar ao {grupoDoRelatorio.bug_id}
          </button>
        )}

        {grupoAberto && (
          <article className="cartao detalhe">
            <div className="resumo-topo">
              <h2 className="resumo-titulo">{grupoAberto.titulo}</h2>
              <span className={`selo selo-${grupoAberto.gravidade}`}>{GRAVIDADES[grupoAberto.gravidade]}</span>
            </div>
            <p className="nota">{grupoAberto.bug_id} · {textoDoGrupo(grupoAberto)}</p>
            <p className="explicacao">
              Em vez de {grupoAberto.total} tickets soltos, o time vê um incidente só. A gravidade do grupo é a do
              relato mais grave.
            </p>

            <h3 className="subtitulo">Relatos confirmados nesta fila</h3>
            <ul className="relatos-do-grupo">
              {grupoAberto.relatorios.map((relatorio) => (
                <li key={relatorio.id}>
                  <button type="button" className="item-fila" onClick={() => setAberto(relatorio.id)}>
                    <span className="item-topo">
                      <span className={`selo selo-${relatorio.gravidade_sugerida.nivel}`}>
                        {GRAVIDADES[relatorio.gravidade_sugerida.nivel]}
                      </span>
                      <span className="item-id">{relatorio.id} · {tempoAtras(relatorio.criado_em)}</span>
                    </span>
                    <span className="item-titulo">{relatorio.titulo}</span>
                    {seloReproducao(relatorio)}
                  </button>
                </li>
              ))}
            </ul>
            {grupoAberto.fora_da_fila > 0 && (
              <p className="nota">
                + {grupoAberto.fora_da_fila} relatos vinculados antes, que não estão nesta demonstração.
              </p>
            )}
          </article>
        )}

        {relatorioAberto && (
          <DetalheRelatorio
            key={relatorioAberto.id}
            relatorio={relatorioAberto}
            aoDecidir={(decisao) => decidir(relatorioAberto, decisao)}
          />
        )}

        {!grupoAberto && !relatorioAberto && (
          <div className="cartao"><p className="nota">A fila está vazia.</p></div>
        )}
      </div>
    </div>
  );
}
