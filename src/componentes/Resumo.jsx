// Resumo do relatório gerado, para o atendente conferir antes de enviar ao QA.
import { AlertTriangle, Copy } from 'lucide-react';
import { GRAVIDADES, LACUNAS } from '../rotulos.js';

export function Resumo({ relatorio }) {
  const { gravidade_sugerida: gravidade, possivel_duplicado: duplicado, ambiente } = relatorio;
  const ambienteTexto = Object.values(ambiente).filter((v) => v !== 'não informado').join(', ') || 'não informado';

  return (
    <div className="cartao resumo">
      <div className="resumo-topo">
        <h2 className="resumo-titulo">{relatorio.titulo}</h2>
        <span className={`selo selo-${gravidade.nivel}`}>{GRAVIDADES[gravidade.nivel]}</span>
      </div>
      <p className="nota">{gravidade.justificativa}</p>

      {duplicado && (
        <div className="aviso aviso-duplicado">
          <Copy size={16} aria-hidden="true" />
          <span>
            Parece o <strong>{duplicado.bug_id}</strong> ({duplicado.titulo}): este seria o{' '}
            {duplicado.relatos_vinculados + 1}º relato. {duplicado.justificativa}
          </span>
        </div>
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
        <div><dt>Ambiente</dt><dd>{ambienteTexto}</dd></div>
      </dl>

      {relatorio.lacunas.length > 0 && (
        <div className="aviso aviso-lacuna">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>Não informado: {relatorio.lacunas.map((l) => LACUNAS[l] || l).join(', ')}</span>
        </div>
      )}
    </div>
  );
}
