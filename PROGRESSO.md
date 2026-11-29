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
| 3 | Backend: endpoint + camada de IA (provedor real + modo demo) | ✅ 3a (modo demo, rotas, testes) e 3b (Gemini, prompts, disjuntor de limite) | 👀 Revisar o código |
| 4 | Frontend: tela da entrevista | ✅ tela do atendente funcionando com o Gemini real | 👀 Revisar o código e testar no navegador |
| 5 | Frontend: relatório, duplicados, fila do QA | ✅ fila com exemplos fictícios, agrupamento por bug e decisões do QA | 👀 Revisar o código e testar no navegador |
| 6 | Publicação online (link para a banca) | ✅ no ar em https://assistente-de-relatos.vercel.app com o Gemini real | 👀 Testar o link no celular e no computador |
| 7 | Avaliação da IA com 10 relatos vagos de teste | ✅ ver `docs/AVALIACAO.md` (Gemini) e `docs/AVALIACAO-demo.md` (regras) | 👀 Ler os resultados |
| 8 | Slides, pitch e ensaio | ✅ 12 slides entregues em 29/11 (arquivos em `docs/slides/`) | — |

Planejamento por dia:
- **26/11:** etapas 0, 1 e 2 (dúvidas, modelagem, protótipos de tela).
- **27/11:** etapas 3 e 4 (backend com IA e tela da entrevista).
- **28/11:** etapas 5 e 6 (relatório, duplicados, fila do QA e publicação online).
- **29/11:** etapas 7 e 8 (teste da IA, slides, ensaio) e **envio até as 20h**.

Regra de corte: se atrasar, o que sai primeiro é a fila agrupada por bug; depois, a fila do QA vira só uma lista simples. A entrevista e o relatório nunca saem.

**Ajustes de 2026-11-27 (aprovados pelo candidato):**
- **Fila do QA nunca vazia:** ela começa com alguns relatórios fictícios (rotulados), porque cada avaliador abre o link num navegador "limpo" (os relatórios ficam no `localStorage`).
- **Publicação antecipada:** uma primeira versão vai para a Vercel na manhã de 28/11, mesmo incompleta, para descobrir problemas de hospedagem com tempo.
- **Sem vídeo:** o edital pede slides **ou** vídeo, e o candidato não quer arriscar. A garantia contra falha do link são **prints das telas dentro dos slides**.

---

## 5. Pendências e dúvidas em aberto

- [x] Prazo final: 29/11/2026 às 23h59.
- [x] Escolher o provedor de IA → Gemini (nível gratuito).
- [ ] Criar a chave de API em aistudio.google.com (o candidato faz isso; ver a seção 6).
- [x] Nome do produto → **BugBrief**, com o slogan "Do 'não funciona' ao passo a passo" (escolhido em 29/11; nome e slogan ficam em `src/marca.js`).
- [x] Pitch pessoal → escrito e aprovado em 29/11 (slide 1).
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

- **2026-11-26:** Etapa 3a feita: backend Node.js + Express com modo demo baseado em regras, validação com Zod, adapter de IA com fallback, rotas da API e 12 testes automáticos (todos passando). Os 3 cenários da demo rodam de ponta a ponta.

- **2026-11-27:** Reposicionamento aprovado: "telefone sem fio" entre cliente, atendente e QA; o atendente é o usuário principal (ver `docs/MODELAGEM.md`, seção 0). Modelo escolhido: `gemini-3.5-flash-lite` (0,9 s contra 4 a 93 s dos outros testados). Etapa 3b feita: `server/ia/prompts.js` e `server/ia/gemini.js`, script `npm run cenarios`. Os 3 cenários rodaram com o Gemini real: perguntas em cerca de 1 s, e os duplicados BUG-104 e BUG-108 encontrados. **Descoberto o limite do nível gratuito: 15 chamadas por minuto** (uma entrevista completa faz de 6 a 8). Criado o "disjuntor": num erro 429, a IA real pausa 30 s e o modo demo assume. 13 testes passando.

- **2026-11-27:** Etapa 4 feita: front-end React 19 + Vite 6 (o Vite 8 exige Node 22.12+, e a máquina tem a 22.11). Tela do atendente com escolha do perfil, conversa "Pergunte ao cliente", respostas rápidas, "Cliente não sabe", checklist ao vivo, resumo com o aviso de duplicado ("este seria o 7º relato") e envio ao QA (`localStorage`). Testada no navegador com o Gemini real: entrevista do Pix completa, BUG-104 encontrado e sem erros no console. Layout para celular verificado. A aba "Fila do QA" ainda é um marcador (Etapa 5).

- **2026-11-27:** Etapa 5 feita (adiantada): fila do QA com 7 relatos fictícios pré-carregados (`src/dados/exemplos.js`, datas relativas a "agora"), regras de agrupar e ordenar em `src/fila.js` (6 testes novos, 19 no total), tela `telas/FilaQA.jsx` e `componentes/DetalheRelatorio.jsx`. O QA confirma ou rejeita o duplicado ("Confirmar" / "É diferente" / "Desfazer"), marca "Consegui reproduzir?" e vê a entrevista original. Duplicados confirmados viram um grupo ("BUG-104 · 6 relatos · 3 hoje"). Botão "Recomeçar demonstração" para a banca. Testada no navegador: confirmação, reprodução, entrevista, decisões salvas após recarregar, layout de celular e nenhum erro no console. Chave do `localStorage` mudou para `relatos-qa-v2`.
  - **Regra da contagem:** total do grupo = relatos vinculados antes (de `data/bugs-abertos.json`, que já incluem os exemplos) + relatos novos confirmados. **Limitação conhecida:** a base de bugs do servidor é fixa, então o aviso do atendente diz "7º relato" mesmo se já houver outro relato novo confirmado. Num sistema real, a contagem viria do banco de dados.

- **2026-11-27:** Etapa 5 commitada (`ff19420`). Etapa 6 iniciada: `api/index.js` (o app Express como Vercel Function, sem `app.listen`) e `vercel.json` (front Vite em `dist/`, e `/api/*` reescrito para a função). Testado localmente em modo demo: `/api/saude` e a entrevista respondem. A documentação da Vercel (lida em 27/11) não cobre Vite e Express no mesmo projeto, então a reescrita de `/api/*` só será confirmada depois de publicar.

- **2026-11-27:** Código publicado em https://github.com/dyefferson-ribeiro/assistente-de-relatos (público). Antes do primeiro envio, o autor dos commits foi trocado para o e-mail privado do GitHub (agora padrão global do git). O primeiro `git push` precisa ser feito no terminal do candidato (o login abre o navegador). Site publicado na Vercel: **https://assistente-de-relatos.vercel.app**. Confirmado: a página abre, a reescrita de `/api/*` funciona (saúde, entrevista e 404) e a fila mostra os exemplos sem erros no console. **Pendente:** a API respondeu com `motivo: sem_ia_configurada`, ou seja, as variáveis do Gemini não chegaram à função.
  - ~~Suspeita de erro na regra de relato vago do modo demo~~: **alarme falso**. O `curl` do terminal do Windows enviou o "ã" corrompido. Testado com o texto correto, a regra funciona. Lição: testar a API com `node`/`fetch` (UTF-8), não com `curl` no Git Bash.

- **2026-11-28:** Causa do modo demo: as variáveis nunca foram salvas no projeto da Vercel (a lista estava vazia). O candidato adicionou as 3 em Projeto → Environment Variables. Correção enviada (`207c169`): `config.js` limpa espaços e aspas das variáveis, e `/api/saude` mostra `configuracao: {ia_pedida, tem_chave, tem_modelo}` sem expor a chave. O envio ao GitHub disparou a publicação automática. Confirmado no site: `provedor: gemini`, `modo: real`, e a primeira pergunta da entrevista respondeu em 1,1 s. **Etapa 6 concluída.**

- **2026-11-28:** Etapa 7 feita: `scripts/avaliacao/casos.js` (10 relatos vagos com gabarito, incluindo 2 armadilhas: cartão recusado sem duplicado e tentativa de manipulação) e `scripts/avaliar-ia.js` (`npm run avaliar` ou `npm run avaliar -- demo`), que espera 4,5 s entre chamadas para respeitar o limite. Resultados na seção 7. Nenhuma correção de código foi necessária.

- **2026-11-29:** Nome escolhido: **BugBrief** (inglês, sério, com foco no bug), com o slogan "Do 'não funciona' ao passo a passo". Trocado em `src/marca.js` e no título da página. O repositório e o link da Vercel continuam como `assistente-de-relatos`.

- **2026-11-29:** Etapa 8: apresentação de 12 slides criada (paleta do edital: creme #F4F7EE, azul-marinho #17325A, verde-limão #A3EF14; fonte Montserrat; sem logo da YouShop). Prints tirados do site publicado em alta resolução. Cópia dos arquivos em `docs/slides/`.

## 9. Próximo passo

1. **Candidato revisa** o código das Etapas 3, 4 e 5 e testa as duas telas no próprio navegador (incluindo uma entrevista enviada e depois confirmada na fila).
2. **Etapa 6 concluída:** https://assistente-de-relatos.vercel.app (código em https://github.com/dyefferson-ribeiro/assistente-de-relatos). Cada envio ao GitHub publica sozinho.
3. **Etapa 8 (29/11):** slides (até 12, com o pitch primeiro), prints das telas, números da avaliação e ensaio.

**Como rodar o protótipo inteiro (front e back):**
```
nvm use 22.11.0
npm run dev
```
Depois, abrir http://localhost:5173 no navegador.

**Estrutura do front-end (`src/`):** `main.jsx` (ponto de entrada) → `App.jsx` (cabeçalho e abas) → `telas/Atendimento.jsx` (a lógica da tela, com as 4 fases) e `telas/FilaQA.jsx` (a fila do QA) → `componentes/` (`Conversa`, `Checklist`, `Resumo`, `DetalheRelatorio`). Também: `fila.js` (regras de agrupar e ordenar, testadas), `dados/exemplos.js` (relatos fictícios iniciais), `api.js` (chamadas ao backend), `armazenamento.js` (`localStorage`), `rotulos.js` (textos da tela), `marca.js` (nome do produto) e `estilos.css`.

**Atenção ao limite de 15 chamadas por minuto:** não rodar `npm run cenarios` várias vezes seguidas. Na demo para a banca, cada entrevista faz de 6 a 8 chamadas, então cabem cerca de 2 entrevistas por minuto.

**Como rodar o backend:**
- O projeto exige **Node 22** (o SDK do Gemini pede isso). No terminal: `nvm use 22.11.0`.
- `npm install` (só na primeira vez), `npm test` (testes) e `npm run server` (API em http://localhost:3001/api/saude).

**Ordem sugerida de leitura do código:**
1. `server/dominio/checklist.js`: o mapa de informações.
2. `server/dominio/esquemas.js`: os formatos validados com Zod.
3. `server/dominio/entrevista.js`: as regras da entrevista (limite e proteções).
4. `server/ia/provedor.js`: o adapter com tentativa extra e fallback.
5. `server/ia/demo.js`: o modo demo baseado em regras.
6. `server/dominio/relatorio.js` e `server/app.js`: o relatório e as rotas.
7. `tests/`: os testes, que documentam o comportamento esperado.
