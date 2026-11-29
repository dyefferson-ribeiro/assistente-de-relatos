// Estrutura geral: cabeçalho, navegação entre as duas telas e o aviso de dados fictícios.
import { useState } from 'react';
import { Headset, ListChecks } from 'lucide-react';
import { NOME_PRODUTO, SLOGAN } from './marca.js';
import { Atendimento } from './telas/Atendimento.jsx';
import { FilaQA } from './telas/FilaQA.jsx';

export default function App() {
  const [tela, setTela] = useState('atendimento');
  // Relatório recém-enviado, para abrir já selecionado na fila.
  const [destaqueId, setDestaqueId] = useState(null);

  function irParaFila(id = null) {
    setDestaqueId(id);
    setTela('fila');
  }

  return (
    <div className="app">
      <header className="cabecalho">
        <div>
          <p className="marca">{NOME_PRODUTO}</p>
          <p className="nota">{SLOGAN} · Protótipo para o Desafio de Inovação YouShop 2027</p>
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
            onClick={() => irParaFila()}
          >
            <ListChecks size={16} aria-hidden="true" /> Fila do QA
          </button>
        </nav>
      </header>

      <p className="faixa-demo">Demonstração com dados fictícios. Não representa sistemas ou dados reais da YouShop.</p>

      <main>
        {tela === 'atendimento' && <Atendimento aoVerFila={irParaFila} />}
        {tela === 'fila' && <FilaQA destaqueId={destaqueId} />}
      </main>
    </div>
  );
}
