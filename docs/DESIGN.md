# Etapa 2 — Design das telas

> **Status:** ✅ aprovado pelo candidato em 2026-11-26
> Os protótipos foram apresentados na conversa como imagens interativas. Este arquivo registra a decisão para que qualquer sessão futura saiba o que construir.

## Atualização de 2026-11-27: reposicionamento para o atendente

As telas abaixo continuam valendo, com estes ajustes (aprovados pelo candidato):
- **Tela 1:** o usuário é o **atendente**. No topo, ele escolhe "Quem está com o problema?" (Comprador, Produtor, Creator). Os balões indicam quem fala: "O que o cliente disse", **"Pergunte ao cliente"** e "Resposta do cliente". O botão "Não sei" vira **"Cliente não sabe"**, e o campo de texto diz "Anote a resposta do cliente".
- **Fim da entrevista:** se houver duplicado, aparece o aviso "Parece o BUG-104: este seria o Nº relato".
- **Tela 2:** relatos confirmados como duplicados são **agrupados** sob o bug, com a contagem ("7 relatos · 4 hoje") e o botão "Ver os 7 relatos".

## Opções avaliadas para a tela de quem relata

| Opção | Descrição | Decisão |
|---|---|---|
| **A — Conversa com relatório ao vivo** | Chat à esquerda; à direita, um checklist das informações que fica verde conforme a IA coleta | ✅ **Escolhida** |
| B — Uma pergunta por vez | Um cartão com barra de progresso, respostas rápidas e "não sei" | Descartada. Simples, mas esconde o trabalho da IA. **É o plano B** se faltar tempo: basta esconder o checklist da A |
| C — Formulário que a IA preenche | Campos pré-preenchidos, com o que falta destacado em amarelo | Descartada. Pode intimidar quem não é técnico |

**Por que a A:** numa demo curta, o avaliador vê a IA raciocinando sobre o que falta, sem precisar de explicação (critério "visão tecnológica").

## Tela 1 — Quem relata (opção A)

**Computador (duas colunas):**
- **Esquerda: o chat.**
  - Mensagens da pessoa à direita, em azul claro; mensagens da IA à esquerda, em cinza claro.
  - Sob a última pergunta da IA, **botões de resposta rápida** (ex.: "Celular", "Computador") e sempre o botão **"Não sei"**.
  - Embaixo, um campo de texto e o botão "Enviar".
  - A tela rola sozinha até a última mensagem.
- **Direita: "Relatório em construção".**
  - Lista das informações: onde aconteceu, o que esperava, o que aconteceu, mensagem de erro, dispositivo e navegador, frequência, quantas pessoas (e a informação extra da área, quando houver).
  - Ícones de estado: ✔ verde = coletado · ⟳ = sendo perguntado agora · ○ cinza = pendente · ⚠ amarelo = não informado.
  - Rodapé: "Pergunta X de até 5".

**Celular (uma coluna):** o chat ocupa a tela, e o checklist fica recolhido num botão ("Ver progresso").

**Ao terminar a entrevista:** a pessoa vê um resumo do relatório e confirma o envio.

**Rótulo obrigatório:** um aviso discreto de "Demonstração com dados fictícios" e, quando a IA estiver em modo demo, um aviso "IA em modo demonstração".

## Tela 2 — Fila do QA

**Esquerda: a fila.**
- Lista de relatórios ordenada por gravidade (crítica → baixa) e depois por data.
- Cada item mostra: o selo de gravidade (vermelho = crítica, amarelo = alta, cinza = média ou baixa), o ID (REL-000X) e o título.

**Direita: o relatório aberto.**
- Título, selo de gravidade e a linha "Relatado por [perfil] · N perguntas · IA: [Gemini ou demo]".
- Passos para reproduzir (lista numerada).
- Esperado, obtido, ambiente e abrangência, em duas colunas.
- **Lacunas** em destaque amarelo: "Não informado: ...".
- **Possível duplicado** num quadro azul: o ID do bug, a confiança, a justificativa e os botões **"Confirmar"** e **"É diferente"**.
- Rodapé: **"Consegui reproduzir?"** com os botões **Sim** e **Não**, e o botão **"Ver entrevista"**, que mostra as perguntas e respostas originais.

## Ideias avaliadas e deixadas para os slides ("próximos passos")

Em 2026-11-26, o candidato viu uma versão da tela do QA com 6 ideias extras e **preferiu manter a primeira versão, mais limpa**. As ideias ficam para o slide de próximos passos:

1. **Pedir mais informação, traduzido:** o QA escreve uma dúvida técnica, e a IA a traduz para linguagem simples para quem relatou (a ponte nos dois sentidos).
2. **Rastro de cada informação:** cada campo mostra de qual resposta veio, e o que foi deduzido aparece como "inferido".
3. **Copiar para o Jira:** exportar o relatório no formato de *issue*.
4. **Painel de lacunas:** o que os relatos mais deixam de informar (ex.: 60% sem mensagem de erro).
5. **Caso de teste sugerido:** rascunho no formato Dado / Quando / Então.
6. **"Está esquentando":** selo para bugs com muitos relatos recentes.

## Diretrizes visuais
- Tema claro por padrão, com suporte a tema escuro se der tempo.
- Visual limpo: bordas finas, sem sombras pesadas e no máximo um botão de destaque por tela.
- Textos em português simples, com verbos nos botões ("Enviar", "Confirmar") e sem jargão técnico na tela de quem relata.
- Ícones: biblioteca `lucide-react`, que o candidato já conhece.
