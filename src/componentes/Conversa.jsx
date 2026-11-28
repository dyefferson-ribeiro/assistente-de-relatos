// A conversa: o que o cliente disse, as perguntas da IA e as respostas.
import { useEffect, useRef } from 'react';

function Balao({ autor, rotulo, children, apagado = false }) {
  return (
    <div className={`balao balao-${autor} ${apagado ? 'balao-apagado' : ''}`}>
      <span className="balao-rotulo">{rotulo}</span>
      {children}
    </div>
  );
}

export function Conversa({ relato, historico, perguntaAtual, pensando }) {
  const fim = useRef(null);

  // Sempre que a conversa cresce, rola até a última mensagem.
  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [historico.length, perguntaAtual, pensando]);

  return (
    <div className="conversa" aria-live="polite">
      <Balao autor="cliente" rotulo="O que o cliente disse">{relato}</Balao>

      {historico.map((item, indice) => (
        <div key={indice}>
          <Balao autor="ia" rotulo="Pergunte ao cliente">{item.pergunta}</Balao>
          <Balao autor="cliente" rotulo="Resposta do cliente" apagado={item.nao_sei}>
            {item.nao_sei ? 'Cliente não sabe' : item.resposta}
          </Balao>
        </div>
      ))}

      {perguntaAtual && !pensando && (
        <Balao autor="ia" rotulo="Pergunte ao cliente">{perguntaAtual}</Balao>
      )}

      {pensando && (
        <Balao autor="ia" rotulo="Assistente">
          <span className="pensando">Analisando o que falta…</span>
        </Balao>
      )}

      <div ref={fim} />
    </div>
  );
}
