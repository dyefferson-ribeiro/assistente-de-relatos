// Tela do atendente: a IA diz o que perguntar ao cliente, enquanto ele ainda está no atendimento.
//
// Fases da tela:
//   "inicio"     → o atendente escolhe o perfil e escreve o que o cliente disse
//   "entrevista" → a IA faz até 5 perguntas
//   "revisao"    → o atendente confere o relatório
//   "enviado"    → o relatório foi para a fila do QA

import { useState } from 'react';
import { Send, RotateCcw, CheckCircle2 } from 'lucide-react';
import { pedirProximaPergunta, gerarRelatorio } from '../api.js';
import { salvarRelatorio } from '../armazenamento.js';
import { PERFIS } from '../rotulos.js';
import { Conversa } from '../componentes/Conversa.jsx';
import { Checklist } from '../componentes/Checklist.jsx';
import { Resumo } from '../componentes/Resumo.jsx';

export function Atendimento({ aoVerFila }) {
  const [fase, setFase] = useState('inicio');
  const [perfil, setPerfil] = useState('comprador');
  const [relato, setRelato] = useState('');
  const [historico, setHistorico] = useState([]);
  const [passo, setPasso] = useState(null); // última resposta da API
  const [relatorio, setRelatorio] = useState(null);
  const [resposta, setResposta] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  // Pede a próxima pergunta. Se a IA decidir concluir, já gera o relatório.
  async function avancar(novoHistorico) {
    setCarregando(true);
    setErro('');
    try {
      const pedido = { relato, perfil, historico: novoHistorico };
      const proximo = await pedirProximaPergunta(pedido);
      setPasso(proximo);
      if (proximo.acao === 'concluir') {
        setRelatorio(await gerarRelatorio(pedido));
        setFase('revisao');
      }
    } catch (e) {
      setErro(`Não foi possível continuar: ${e.message}`);
    } finally {
      setCarregando(false);
    }
  }

  function comecar(evento) {
    evento.preventDefault();
    if (relato.trim().length < 5) {
      setErro('Escreva o que o cliente disse (pelo menos 5 caracteres).');
      return;
    }
    setFase('entrevista');
    avancar([]);
  }

  function responder(texto, naoSabe = false) {
    if (!naoSabe && !texto.trim()) {
      setErro('Anote a resposta do cliente ou clique em "Cliente não sabe".');
      return;
    }
    const item = {
      pergunta: passo.pergunta,
      campo_alvo: passo.campo_alvo,
      resposta: naoSabe ? '' : texto.trim(),
      nao_sei: naoSabe,
    };
    const novoHistorico = [...historico, item];
    setHistorico(novoHistorico);
    setResposta('');
    avancar(novoHistorico);
  }

  function enviarAoQa() {
    salvarRelatorio(relatorio);
    setFase('enviado');
  }

  function recomecar() {
    setFase('inicio');
    setRelato('');
    setHistorico([]);
    setPasso(null);
    setRelatorio(null);
    setResposta('');
    setErro('');
  }

  const modoDemo = passo?.ia?.modo === 'demo' || relatorio?.ia?.modo === 'demo';

  // ---------- Fase 1: início ----------
  if (fase === 'inicio') {
    return (
      <form className="cartao inicio" onSubmit={comecar}>
        <fieldset className="perfis">
          <legend>Quem está com o problema?</legend>
          {PERFIS.map(({ valor, rotulo }) => (
            <label key={valor} className={`chip ${perfil === valor ? 'chip-ativo' : ''}`}>
              <input type="radio" name="perfil" value={valor} checked={perfil === valor} onChange={() => setPerfil(valor)} />
              {rotulo}
            </label>
          ))}
        </fieldset>

        <label className="campo">
          <span>O que o cliente disse?</span>
          <textarea
            rows={3}
            maxLength={2000}
            value={relato}
            onChange={(e) => { setRelato(e.target.value); setErro(''); }}
            placeholder="O pix não funciona"
          />
        </label>
        <p className="nota">Não anote dados pessoais (CPF, cartão, e-mail).</p>

        {erro && <p className="erro" role="alert">{erro}</p>}
        <button type="submit" className="botao-principal">Começar</button>
      </form>
    );
  }

  // ---------- Fase 4: enviado ----------
  if (fase === 'enviado') {
    return (
      <div className="cartao enviado">
        <CheckCircle2 size={32} aria-hidden="true" className="icone-sucesso" />
        <h2>Relatório enviado ao QA</h2>
        <p className="nota">{relatorio.titulo}</p>
        <div className="acoes">
          <button type="button" onClick={recomecar}><RotateCcw size={16} aria-hidden="true" /> Novo atendimento</button>
          <button type="button" className="botao-principal" onClick={() => aoVerFila(relatorio.id)}>Ver na fila do QA</button>
        </div>
      </div>
    );
  }

  // ---------- Fases 2 e 3: entrevista e revisão ----------
  const perguntando = fase === 'entrevista' && passo?.acao === 'perguntar';

  return (
    <div className="atendimento">
      <section className="cartao painel-conversa" aria-label="Conversa">
        {modoDemo && (
          <p className="selo-demo">IA em modo demonstração (regras simples)</p>
        )}

        <Conversa
          relato={relato}
          historico={historico}
          perguntaAtual={perguntando ? passo.pergunta : ''}
          pensando={carregando}
        />

        {perguntando && !carregando && (
          <div className="responder">
            <div className="chips">
              {passo.respostas_rapidas.map((opcao) => (
                <button key={opcao} type="button" className="chip" onClick={() => responder(opcao)}>{opcao}</button>
              ))}
              <button type="button" className="chip chip-nao-sabe" onClick={() => responder('', true)}>Cliente não sabe</button>
            </div>
            <form
              className="linha-resposta"
              onSubmit={(e) => { e.preventDefault(); responder(resposta); }}
            >
              <input
                type="text"
                maxLength={500}
                value={resposta}
                onChange={(e) => { setResposta(e.target.value); setErro(''); }}
                placeholder="Anote a resposta do cliente"
                aria-label="Resposta do cliente"
              />
              <button type="submit" aria-label="Registrar resposta"><Send size={16} aria-hidden="true" /> Registrar</button>
            </form>
          </div>
        )}

        {erro && (
          <div className="erro" role="alert">
            {erro}{' '}
            <button type="button" onClick={() => avancar(historico)}>Tentar de novo</button>
          </div>
        )}

        {fase === 'revisao' && relatorio && (
          <>
            <Resumo relatorio={relatorio} />
            <div className="acoes">
              <button type="button" onClick={recomecar}><RotateCcw size={16} aria-hidden="true" /> Recomeçar</button>
              <button type="button" className="botao-principal" onClick={enviarAoQa}>Enviar ao QA</button>
            </div>
          </>
        )}
      </section>

      <Checklist
        checklist={passo?.checklist}
        perfil={perfil}
        perguntasFeitas={historico.length}
        limite={passo?.limite_perguntas ?? 5}
      />
    </div>
  );
}
