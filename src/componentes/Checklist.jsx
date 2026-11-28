// Painel "Relatório em construção": mostra o que a IA já coletou.
import { Check, Circle, Loader2, CircleSlash } from 'lucide-react';
import { rotulosDoChecklist } from '../rotulos.js';

const ICONES = {
  coletado: { Icone: Check, classe: 'estado-coletado', texto: 'coletado' },
  perguntando: { Icone: Loader2, classe: 'estado-perguntando', texto: 'perguntando agora' },
  pendente: { Icone: Circle, classe: 'estado-pendente', texto: 'pendente' },
  nao_informado: { Icone: CircleSlash, classe: 'estado-nao-informado', texto: 'cliente não sabe' },
};

export function Checklist({ checklist, perfil, perguntasFeitas, limite }) {
  const itens = rotulosDoChecklist(perfil);

  return (
    <aside className="cartao checklist" aria-label="Relatório em construção">
      <h2 className="titulo-cartao">Relatório em construção</h2>
      <ul>
        {itens.map(([campo, rotulo]) => {
          const estado = checklist?.[campo] || 'pendente';
          const { Icone, classe, texto } = ICONES[estado];
          return (
            <li key={campo} className={classe}>
              <Icone size={16} aria-hidden="true" className={estado === 'perguntando' ? 'girando' : ''} />
              <span>{rotulo}</span>
              <span className="sr-only">({texto})</span>
            </li>
          );
        })}
      </ul>
      <p className="nota">
        Pergunta {Math.min(perguntasFeitas + 1, limite)} de até {limite}
      </p>
    </aside>
  );
}
