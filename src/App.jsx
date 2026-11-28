// Estrutura geral: cabeçalho, navegação entre as duas telas e o aviso de dados fictícios.
import { useState } from 'react';
import { Headset, ListChecks } from 'lucide-react';
import { NOME_PRODUTO } from './marca.js';
import { Atendimento } from './telas/Atendimento.jsx';

export default function App() {
  const [tela, setTela] = useState('atendimento');

  return (
    <div className="app">
      <header className="cabecalho">
        <div>
          <p className="marca">{NOME_PRODUTO}</p>
          <p className="nota">Protótipo · Desafio de Inovação YouShop 2027</p>
        </div>
        <nav className="abas" aria-label="Telas">
          <button
            type="button"
            className={tela === 'atendimento' ? 'aba aba-ativa' : 'aba'}
            onClick={() => setTela('atendimento')}
          >
            <Headset size={16} aria-hidden="true" /> Atendimento
          </button>
          <button
            type="button"
            className={tela === 'fila' ? 'aba aba-ativa' : 'aba'}
            onClick={() => setTela('fila')}
          >
            <ListChecks size={16} aria-hidden="true" /> Fila do QA
          </button>
        </nav>
      </header>

      <p className="faixa-demo">Demonstração com dados fictícios. Não representa sistemas ou dados reais da YouShop.</p>

      <main>
        {tela === 'atendimento' && <Atendimento aoVerFila={() => setTela('fila')} />}
        {tela === 'fila' && (
          <div className="cartao">
            <h2>Fila do QA</h2>
            <p className="nota">Em construção (Etapa 5).</p>
          </div>
        )}
      </main>
    </div>
  );
}
