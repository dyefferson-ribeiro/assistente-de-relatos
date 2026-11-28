// O relatório aberto na fila do QA: tudo o que o QA precisa para tentar reproduzir o bug,
// mais as duas decisões humanas: "é o mesmo bug?" e "consegui reproduzir?".
import { useState } from 'react';
import { AlertTriangle, Copy, MessageSquare } from 'lucide-react';
import {
  GRAVIDADES, LACUNAS, FREQUENCIAS, ABRANGENCIAS, CONFIANCAS,
  rotuloDoPerfil, rotuloDaIa, tempoAtras,
} from '../rotulos.js';

function textoDoAmbiente(ambiente) {
  const partes = [];
  const valores = Object.values(ambiente);
  for (let i = 0; i < valores.length; i++) {
    if (valores[i] !== 'não informado') partes.push(valores[i]);
  }
  return partes.join(', ') || 'não informado';
}

export function DetalheRelatorio({ relatorio, aoDecidir }) {
  const [verEntrevista, setVerEntrevista] = useState(false);
  const { gravidade_sugerida: gravidade, possivel_duplicado: duplicado, qa } = relatorio;

  return (
    <article className="cartao detalhe">
      <div className="resumo-topo">
        <h2 className="resumo-titulo">{relatorio.titulo}</h2>
        <span className={`selo selo-${gravidade.nivel}`}>{GRAVIDADES[gravidade.nivel]}</span>
      </div>
      <p className="nota">
        {relatorio.id} · Relatado por {rotuloDoPerfil(relatorio.perfil_do_cliente).toLowerCase()} ·{' '}
        {relatorio.entrevista.length} perguntas · IA: {rotuloDaIa(relatorio.ia)} · {tempoAtras(relatorio.criado_em)}
      </p>
      {relatorio.relato_original && (
        <p className="relato-original">O cliente disse: “{relatorio.relato_original}”</p>
      )}

      <h3 className="subtitulo">Passos para reproduzir</h3>
      <ol className="passos">
        {relatorio.passos_para_reproduzir.map((passo, indice) => (
          <li key={indice}>{passo}</li>
        ))}
      </ol>

      <dl className="detalhes">
        <div><dt>Esperado</dt><dd>{relatorio.resultado_esperado}</dd></div>
        <div><dt>Obtido</dt><dd>{relatorio.resultado_obtido}</dd></div>
        <div><dt>Mensagem de erro</dt><dd>{relatorio.mensagem_de_erro}</dd></div>
        <div><dt>Ambiente</dt><dd>{textoDoAmbiente(relatorio.ambiente)}</dd></div>
        <div><dt>Frequência</dt><dd>{FREQUENCIAS[relatorio.frequencia]}</dd></div>
        <div><dt>Quantas pessoas</dt><dd>{ABRANGENCIAS[relatorio.abrangencia]}</dd></div>
      </dl>
      <p className="nota">Gravidade sugerida pela IA: {gravidade.justificativa}</p>

      {relatorio.lacunas.length > 0 && (
        <div className="aviso aviso-lacuna">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>Não informado: {relatorio.lacunas.map((l) => LACUNAS[l] || l).join(', ')}</span>
        </div>
      )}

      {duplicado && duplicado.decisao_humana !== 'rejeitado' && (
        <div className="aviso aviso-info">
          <Copy size={16} aria-hidden="true" />
          <div>
            <p>
              {duplicado.decisao_humana === 'confirmado' ? 'Confirmado como ' : 'Possível duplicado do '}
              <strong>{duplicado.bug_id}</strong>: {duplicado.titulo}
              {duplicado.decisao_humana === 'pendente' && ` (confiança ${CONFIANCAS[duplicado.confianca]})`}
            </p>
            <p className="nota-aviso">{duplicado.justificativa}</p>
            <div className="acoes-aviso">
              {duplicado.decisao_humana === 'pendente' ? (
                <>
                  <button type="button" onClick={() => aoDecidir({ duplicado: 'confirmado' })}>Confirmar</button>
                  <button type="button" onClick={() => aoDecidir({ duplicado: 'rejeitado' })}>É diferente</button>
                </>
              ) : (
                <button type="button" onClick={() => aoDecidir({ duplicado: 'pendente' })}>Desfazer</button>
              )}
            </div>
          </div>
        </div>
      )}
      {duplicado && duplicado.decisao_humana === 'rejeitado' && (
        <p className="nota">
          A IA sugeriu o {duplicado.bug_id}, mas o QA marcou como diferente.{' '}
          <button type="button" className="link" onClick={() => aoDecidir({ duplicado: 'pendente' })}>Desfazer</button>
        </p>
      )}

      <div className="rodape-detalhe">
        <div className="reproduziu" role="group" aria-label="Consegui reproduzir?">
          <span>Consegui reproduzir?</span>
          <button
            type="button"
            aria-pressed={qa.reproduziu === true}
            className={qa.reproduziu === true ? 'botao-sim' : ''}
            onClick={() => aoDecidir({ reproduziu: qa.reproduziu === true ? null : true })}
          >
            Sim
          </button>
          <button
            type="button"
            aria-pressed={qa.reproduziu === false}
            className={qa.reproduziu === false ? 'botao-nao' : ''}
            onClick={() => aoDecidir({ reproduziu: qa.reproduziu === false ? null : false })}
          >
            Não
          </button>
        </div>
        {relatorio.entrevista.length > 0 && (
          <button type="button" aria-expanded={verEntrevista} onClick={() => setVerEntrevista(!verEntrevista)}>
            <MessageSquare size={16} aria-hidden="true" /> {verEntrevista ? 'Esconder entrevista' : 'Ver entrevista'}
          </button>
        )}
      </div>

      {verEntrevista && (
        <ol className="entrevista">
          {relatorio.entrevista.map((item, indice) => (
            <li key={indice}>
              <span className="entrevista-pergunta">{item.pergunta}</span>
              <span>{item.resposta}</span>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
