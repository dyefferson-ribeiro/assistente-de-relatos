# PROGRESSO DO PROJETO — Desafio de Inovação YouShop 2027

> **Como usar este arquivo:** ao abrir uma nova sessão com qualquer agente de IA, peça:
> *"Leia o PROGRESSO.md e continue de onde paramos."*
> Atualize este arquivo ao fim de cada etapa.

Última atualização: 2026-11-26

---

## 1. Resumo do projeto

**Ideia escolhida:** uma IA que **entrevista quem relata um bug** (atendentes, produtores, creators, compradores — pessoas não técnicas) e entrega ao time de QA um **relatório estruturado e reproduzível**, além de detectar relatos duplicados.

**Problema (FATO do edital):** o time de QA "precisa reproduzir falhas que muitas vezes são relatadas de forma vaga".

**Nome:** PENDENTE (sugestões: Relato Claro, Ponte, BugTalk).

**Prazo:** **29/11/2026 às 23h59** (confirmado pelo candidato). Depois disso, o envio é reprovado automaticamente. Meta interna: enviar até as 20h do dia 29.

**Entrega:** até 12 slides (o pitch pessoal é o slide 1) ou vídeo de até 8 min, mais o link do protótipo.

---

## 2. Decisões tomadas

| Data | Decisão | Motivo |
|---|---|---|
| 2026-11-26 | Abandonar o escopo do OPS INTELLIGENCE (dashboard de 4 frentes) | Não cabe em 3 dias com qualidade |
| 2026-11-26 | Escolhida a ideia 4: entrevista de bug com IA para QA | Dor escrita no edital; viável; combina com o perfil (vendas, ponte entre áreas, freelances, estudo de QA) |
| 2026-11-26 | Stack: React + Vite (front) e Node.js (back) | O candidato já pratica essas tecnologias |
| 2026-11-26 | A chave de API fica só no backend | Segurança: chave no navegador vaza |
| 2026-11-26 | A camada de IA terá um "modo demo" sem chave | Permite desenvolver e apresentar mesmo sem API; padrão real (adapter) |
| 2026-11-26 | Provedor de IA: Gemini, nível gratuito da API (chave do Google AI Studio) | Sem custo e sem cartão; o adapter permite trocar depois; usar só dados fictícios |
| 2026-11-26 | Entrega em slides (até 12, pitch no slide 1) | Mais rápido de ajustar até o último minuto |
| 2026-11-26 | Repositório Git próprio (branch `main`) e `.gitignore` protegendo `.env` e `node_modules` | A pasta do usuário inteira também é um repositório Git; o projeto precisa ficar isolado |
| 2026-11-26 | Projeto movido para `C:\projetos\youshop` | O OneDrive sincroniza milhares de arquivos do `node_modules` e pode travar arquivos usados pelo Vite |

---

## 3. Escopo do MVP

**Entra:**
1. Entrevista: a IA faz no máximo 4–5 perguntas, só sobre o que falta.
2. Relatório estruturado: passos, esperado, obtido, ambiente, gravidade sugerida, campos "não informado".
3. Detecção de duplicados contra uma lista fictícia de bugs abertos.
4. Fila do QA com o botão "consegui reproduzir: sim/não" (métrica principal).

**Fica fora (vai para os slides como próximos passos):** captura automática de tela e console, integração com Jira, login.

**Regras:** todos os dados são fictícios e rotulados. Nada é afirmado sobre sistemas internos da YouShop.

---

## 4. Etapas

Legenda: ⬜ não iniciada · 🟨 em andamento · ✅ concluída · 👀 aguardando revisão do candidato

| # | Etapa | Status | Revisão do candidato |
|---|---|---|---|
| 0 | Preparação: dúvidas, chave de API, repositório Git, ambiente | ✅ (faltam a chave e o GitHub, sem bloquear) | — |
| 1 | Modelagem: fluxo, formato JSON do relatório, dados fictícios | ✅ aprovada | — |
| 2 | Design: 1 a 3 protótipos de interface para validar | ✅ opção A escolhida (ver `docs/DESIGN.md`) | — |
| 3 | Backend: endpoint + camada de IA (provedor real + modo demo) | ⬜ | Revisar o código |
| 4 | Frontend: tela da entrevista | ⬜ | Revisar o código |
| 5 | Frontend: relatório, duplicados, fila do QA | ⬜ | Revisar o código |
| 6 | Publicação online (link para a banca) | ⬜ | Testar o link |
| 7 | Avaliação da IA com 10 relatos vagos de teste | ⬜ | Ler os resultados |
| 8 | Slides, pitch e ensaio | ⬜ | Aprovar |

Planejamento por dia:
- **26/11:** etapas 0, 1 e 2 (dúvidas, modelagem, protótipos de tela).
- **27/11:** etapas 3 e 4 (backend com IA e tela da entrevista).
- **28/11:** etapas 5 e 6 (relatório, duplicados, fila do QA e publicação online).
- **29/11:** etapas 7 e 8 (teste da IA, slides, ensaio) e **envio até as 20h**.

Regra de corte: se atrasar, o que sai primeiro é a detecção de duplicados; depois, a fila do QA vira só uma lista simples. A entrevista e o relatório nunca saem.

---

## 5. Pendências e dúvidas em aberto

- [x] Prazo final: 29/11/2026 às 23h59.
- [x] Escolher o provedor de IA → Gemini (nível gratuito).
- [ ] Criar a chave de API em aistudio.google.com (o candidato faz isso; ver a seção 6).
- [ ] Escolher o nome do projeto.
- [ ] História real para o pitch: algum cliente (Vivo ou freelance) já relatou um problema de forma vaga?
- [x] Formato da entrega → slides.
- [x] Repositório Git separado → criado (ainda sem nenhum commit).
- [ ] Conta no GitHub: confirmar até a Etapa 6.
- [x] Local do projeto → movido para `C:\projetos\youshop` (fora do OneDrive).
- [ ] Apagar a cópia antiga em `OneDrive\Área de Trabalho\YOUSHOP` (o candidato faz isso, depois de confirmar que a nova pasta abre).

---

## 6. Notas sobre a chave de API

- A chave é **paga por uso** (por token). Nenhuma chave deve ir para o GitHub: ela fica em um arquivo `.env` que está no `.gitignore`.
- Criar a conta, pôr créditos e gerar a chave é feito **pelo candidato**, não pela IA.
- Enquanto não houver chave, o projeto roda em **modo demo** (respostas simuladas).
- **Gemini (verificado em 2026-11-26 na página de preços do Google AI Studio):** a API tem um nível gratuito que não exige cobrança configurada, com modelos Flash e Flash-Lite. No nível gratuito, **o conteúdo enviado pode ser usado pelo Google para melhorar os produtos dele**, então só mandar dados fictícios. Os limites por minuto e por dia não foram confirmados (aparecem no AI Studio depois do login).
- O candidato tem o Google AI Plus de estudante (1 ano). É um plano do app Gemini e, até onde se sabe, **não inclui a API**. Isso não está confirmado nas páginas da API.

---

## 7. Insights para a apresentação (o que o avaliador procura)

- Diferenciar FATO, HIPÓTESE e PROPOSTA mostra maturidade (critério: profundidade do diagnóstico).
- O "modo demo" com um adapter de provedor é uma decisão de arquitetura real: dá para trocar de IA sem reescrever o app (critério: visão tecnológica).
- Medir a IA com casos de teste mostra que você "reconhece os limites" (critério: visão tecnológica).

---

## 8. Histórico de sessões

- **2026-11-26:** Leitura do edital, do plano OPS INTELLIGENCE e do perfil do candidato. Brainstorm de ideias. Escolhida a ideia 4. Criado este arquivo.
- **2026-11-26:** Etapa 0 concluída (Gemini, slides, repositório Git próprio, projeto movido para `C:\projetos\youshop`). Etapa 1 escrita: `docs/MODELAGEM.md` (fluxo, contrato JSON do relatório, rotas da API, regras da IA, cenários e métricas) e `data/bugs-abertos.json` (12 bugs fictícios). Aguardando revisão do candidato.

- **2026-11-26:** Modelagem aprovada (incluindo as regras de gravidade). Etapa 2 concluída: escolhida a opção A (conversa com relatório ao vivo) e aprovada a tela do QA; registrado em `docs/DESIGN.md`. O contrato de `POST /api/entrevista/proxima` ganhou o campo `checklist`.

## 9. Próximo passo

**Etapa 3 — Backend** (planejada para 27/11): criar o projeto Node.js + Express, o adapter de IA (Gemini + modo demo), a validação do JSON e as rotas da API. O modo demo permite começar antes de existir a chave do Gemini.
