# 00 — Análise Completa dos PDFs das Mentorias + Aplicação ao Desafio Oficial

Consolidação completa da análise técnica do **PersonalAgro ("Zé Agro")** cruzada com a extração passo a passo dos dois guias oficiais das mentorias do **NASA Space Apps Challenge Goiânia** (`IDEACAO_ROLDAO.pdf` e `MVP e Validação – Thaynara Mábille – Space Apps Goiânia.pdf`) e sua aplicação direta no **projeto, escopo de 48h, APIs, testes, entrega e pitch**.

---

## 1. O Desafio Oficial Escolhido (*About the Challenge*)

> *"Farmers around the world navigate shifting temperatures, changing rainfall patterns, water shortages, extreme weather, and declining soil health. These pressures make it difficult to choose crop rotations that protect fields, conserve water, and support long‑term resilience. Your challenge is to create a decision‑support tool that uses NASA Earth observations along with local soil information, crop characteristics, and farmer priorities to help farmers explore rotation strategies that could strengthen soil health and adapt their farms to changing conditions."*

### Tradução Direta nos 4 Pilares Obrigatórios da Entrega
1. **NASA Earth observations:** Umidade do solo na zona da raiz (`GWETROOT`), umidade superficial (`GWETTOP`), chuva corrigida (`PRECTOTCORR`), temperatura máxima/mínima (`T2M_MAX`, `T2M_MIN`) e radiação solar (`ALLSKY_SFC_SW_DWN`) via **NASA POWER Agroclimatology**, além de camadas visuais de satélite (**MODIS NDVI** e **SMAP Soil Moisture**) via **NASA GIBS WMTS**.
2. **Local soil information:** Perfis práticos de solo do Cerrado goiano (`argiloso_fertil`, `medio_cerrado`, `arenoso_seco`, `degradado_compactado`) com capacidade de água disponível (CAD) e risco de compactação, vinculados aos polos de Goiás.
3. **Crop characteristics:** Catálogo técnico Embrapa com família botânica, ciclo em dias, demanda hídrica, tolerância à seca e ao calor, fixação/consumo de nitrogênio, aporte de palhada, profundidade radicular e controle de nematoides/pragas.
4. **Farmer priorities:** O produtor escolhe explicitamente seu objetivo imediato (`agua` — economizar água/segurar seca; `solo` — recuperar terra/adubo verde; `renda` — retorno rápido com segurança; `pragas` — quebrar ciclos de doenças e pragas).

---

## 2. Extração Passo a Passo — PDF 1: `IDEACAO_ROLDAO.pdf`

**Título:** *Além da Criatividade — Ideação* | **Palestrante:** Roldão Barros Jr. (CMO na Forlex | Doutorando Media Lab/UFG)

### 2.1. Mitos vs. Realidade no Hackathon (Slide 5)

| Eixo | Mito Popular | Realidade Prática | No Hackathon (App) |
|---|---|---|---|
| **Origem** | Insight genial que cai do céu | Método, processo e repertório | **Explore a fundo os dados da NASA** |
| **Criatividade** | Dom nato de poucos iluminados | Combinação e recombinação de ideias | **Cruze tecnologia com dores reais** |
| **Objetivo** | Ter a ideia mais revolucionária | Resolver um problema real relevante | **Solução viável e clara para o usuário** |
| **Volume** | A primeira ideia sempre é a certa | Divergir antes para convergir melhor | **Gere 10 opções antes de codar uma** |
| **Resultado** | Ideia abstrata sem aplicação prática | Hipótese testável com protótipo rápido | **Escopo de MVP enxuto para o fim de semana** |

### 2.2. O Método do Duplo Diamante (Slides 6 e 7)

| Fase | 1. Imersão & Desafio (Descobrir) | 2. Divergência / Ideação (Definir) | 3. Convergência / Filtro (Desenvolver & Entregar) |
|---|---|---|---|
| **Foco** | Entender o desafio e o usuário a fundo | Multiplicar hipóteses sem julgamentos | Escolher a melhor aposta para prototipar |
| **Pergunta-Chave** | *"Como nós poderíamos resolver essa dor?"* (HMW) | *"Quantas formas diferentes existem de fazer isso?"* | *"Qual solução gera mais valor com viabilidade?"* |
| **Ferramentas** | Desk Research & Declaração de Problema | Brainstorming, Crazy Eights & SCAMPER | Matriz Esforço × Impacto & Votação Dot |
| **Entrega** | Problema claramente delimitado | Painel diverso de ideias e conceitos | Conceito central do App selecionado |

### 2.3. As 3 Ferramentas Práticas (Slide 8)

| Ferramenta | SCAMPER | Crazy Eights (8 em 8) | Matriz CSD |
|---|---|---|---|
| **Conceito** | Checklist de provocação criativa | 8 ideias desenhadas em 8 minutos | Mapeamento de riscos e premissas |
| **Como Usar** | Substituir, Combinar, Adaptar, Modificar, Propor outro uso, Eliminar, Reorganizar | Dobre uma folha A4 em 8 partes; dedique 1 min por quadro para esboçar telas | Divida em: **Certezas** (fatos), **Suposições** (hipóteses) e **Dúvidas** (a pesquisar) |
| **Impacto** | Destrava soluções inovadoras | Supera a 1ª ideia óbvia e acelera criação | Evita construir um app baseado em achismos |
| **Duração** | 15 a 20 minutos em time | 8 minutos cronometrados e silenciosos | 10 a 15 minutos nas primeiras horas |
| **Aplicação App** | Combine dados climáticos da NASA com rotinas locais | Esboce interfaces e fluxos essenciais sem preciosismo visual | **Valide se a API espacial realmente fornece os dados necessários** |

### 2.4. Os 3 Pilares "Da Ideação ao App" (Slide 9)
1. **01. Dados NASA:** Comece explorando os dados abertos e desafios oficiais. A base de uma ideia vencedora é a relevância e o uso inteligente dos dados espaciais da NASA.
2. **02. Proposta de Valor:** Defina quem usa a aplicação e qual problema concreto ela resolve na Terra ou no Espaço. **Não crie apenas um visor de dados: entregue uma experiência que mude comportamentos.**
3. **03. Escopo do MVP:** **Corte o excesso!** Em um hackathon, ganha quem entrega **uma funcionalidade principal impecável e demonstrável**, e não quem tenta programar 10 recursos pela metade.

### 2.5. Checklist de Ação em 5 Passos (Slide 10)
1. **Enquadramento:** Desmonte o desafio da NASA e defina a dor central em uma pergunta *"Como Nós Poderíamos...?"* (HMW).
2. **Divergência Rápida:** Rodada de Crazy Eights para gerar conceitos visuais de fluxo.
3. **Recombinação:** Use o SCAMPER para combinar as ideias com APIs públicas e bases satelitais/climáticas.
4. **Filtragem Decisiva:** Plote as alternativas na Matriz Esforço × Impacto e eleja apenas a aposta de maior valor.
5. **Prototipação & Pitch:** Esboce a jornada do usuário no app e teste a consistência do storytelling para os jurados.

---

## 3. Extração Passo a Passo — PDF 2: `MVP e Validação – Thaynara Mábille – Space Apps Goiânia.pdf`

**Título:** *MVP & Validação — Um kit prático para construir e validar o seu MVP em 48 horas* | **Palestrante:** Thaynara Mábille (UFG · Edição Goiânia)

### 3.1. O Que É Um MVP de Hackathon (Slides 3 a 5)
- *"Em 48 horas ninguém constrói um produto. Constrói uma **prova** — de que a solução funciona com dados reais e que pode ser utilizada."*
- *"Produto Mínimo Viável: a menor versão da solução capaz de testar a sua hipótese mais arriscada, com o menor esforço possível. Todo MVP responde a uma pergunta. Sem pergunta, é só um protótipo."*
- **Metáfora Skate → Bicicleta → Carro (Slide 5):**
  - ❌ **Assim não:** Roda → Chassi → Carro (cada etapa intermediária é inútil sozinha).
  - ✅ **Assim sim:** Skate → Bicicleta → Carro (cada etapa já anda sozinha e resolve algo desde o primeiro dia).

### 3.2. Ferramenta 1 — Mapa de Suposições (Slide 7)
1. Escreva suposições sobre o **usuário**, os **dados** e o **valor**.
2. Posicione no gráfico **Importância** (Pouco → Muito) × **Evidência** (Pouca → Muita).
3. Escolha o quadrante **"Muito Importante + Pouca Evidência" (TESTE PRIMEIRO)** — essa é a pergunta que o MVP precisa responder.

### 3.3. Ferramenta 2 — Cartão de Teste (Slide 8)
Escreva o critério **ANTES** de testar (depois do teste, qualquer resultado parece que "deu certo"):
- **ACREDITAMOS QUE:** `[hipótese]`
- **PARA VERIFICAR, VAMOS:** `[teste com 5 pessoas]`
- **E MEDIR:** `[taxa de acerto e tempo]`
- **ESTAREMOS CERTOS SE:** `[critério numérico objetivo, ex.: >= 4 de 5 acertam em < 2 minutos sem ajuda]`

### 3.4. Escolha do MVP pelo Tipo de Risco (Slide 9)

| Seu Maior Risco | Pergunta | Formato de MVP | Ferramentas Gratuitas | Tempo |
|---|---|---|---|---|
| **Técnico** | Os dados respondem à pergunta? | Notebook / prova técnica | Google Colab, Python, Cursor, Copilot | 3–6 h |
| **Uso** | A pessoa entende e consegue usar? | Protótipo clicável | Figma, Lovable, v0 | 2–4 h |
| **Valor** | Alguém precisa disso? | Mágico de Oz, concierge ou vídeo | Lovable ou Bolt com dados fixos | 2–4 h |
| **Integração** | Funciona de ponta a ponta? | App mínimo de um fluxo | Lovable, Bolt, Replit, Google AI Studio | 6–10 h |

### 3.5. Corte Radical de Escopo — "Faz, Finge ou Fica de Fora" (Slide 10)
- **FAZ DE VERDADE:** O fluxo principal do início ao fim; o cálculo ou modelo que testa a hipótese; a tela que a pessoa vai usar no teste.
- **FINGE (MOCK):** Login/cadastro → usuário fixo; Dados ao vivo lentos → **CSV pré-baixado**; Notificação → print/mensagem manual; Telas secundárias → imagem estática.
- **FICA DE FORA:** Configurações e painel admin; vários idiomas e perfis; otimização e escalabilidade prematura; todos os *"e se..."*.
- **Regra de ouro:** *Se não ajuda a testar a hipótese, não entra no MVP.*

### 3.6. Vibe Coding com Responsabilidade e Prompt Modelo (Slides 11 a 13)
- **Ferramentas citadas:** Lovable, Bolt.new, v0, Replit, Google AI Studio (Build), Cursor / Copilot / Claude Code.
- **Prompt Modelo (Slide 12):** Descrever fluxo em português, usar CSV pré-baixado quando evitar risco de API, fluxo único sem login nem cadastro, visual simples que funcione no celular. Um pedido por vez, salvar versões no GitHub, gastar créditos no fluxo principal e não em ajuste de cor.
- **Regras de Responsabilidade (Slide 13):**
  1. Confira os números (IA pode inventar dados ou errar cálculos — valide com o dado real).
  2. Proteja suas chaves (nunca deixar API key no código ou repositório público).
  3. Alguém precisa entender o código para corrigir, explicar aos jurados e evoluir.
  4. **Seja transparente no pitch:** diga o que é real e o que é simulado/pré-carregado.
  5. Planeje créditos gratuitos e leia as regras oficiais do Space Apps.

### 3.7. Caso Exemplo da Mentoria (`v1 → v2` com Dados FIRMS — Slide 14)
1. **Suposição:** O brigadista confia no mapa para decidir para onde ir.
2. **MVP v1:** Dados reais do FIRMS + tela de fluxo único.
3. **Teste:** 5 pessoas com a tarefa de escolher a área crítica.
4. **Resultado v1:** 3 de 5 acertaram; travaram na legenda (*"vermelho é mais grave ou mais recente?"*).
5. **Ajuste v2:** Trocaram a legenda confusa por um **ranking numerado**, e **5 de 5 acertaram em menos de 2 minutos**.

### 3.8. Como Validar, Roteiro de 5 Minutos e Ficha de Evidências (Slides 16 a 22)
- **O que medir (Slide 16):**
  - *Técnica:* rode em dado/evento real conhecido → meça `% de acerto, erro, tempo`.
  - *Uso:* teste de tarefa com **5 pessoas, sem explicar antes** → meça `concluiu?, em quanto tempo?, onde travou?`.
  - *Valor:* entrevista sobre como a pessoa resolve isso hoje → meça frequência, esforço atual, o que faria trocar.
- **Roteiro de 5 minutos (Slide 17):** Abertura (30s) → Contexto (30s) → Tarefa pensando em voz alta sem ajuda (3 min) → Fechamento (1 min).
- **Perguntas que validam (Slide 18):** Fatos e passado (*"Como você resolve isso hoje?"*, *"Quando foi a última vez?"*, *"O que te faria trocar?"*) — nunca opinião/futuro (*"Você usaria isso?"*, *"Gostou?"*).
- **Frase Modelo para o Pitch (Slide 20):**
  > *"Testamos [o quê] com [quantas pessoas / quais dados]. Resultado: [número]. Aprendemos [x] e mudamos [y]."*
- **5 Armadilhas que Derrubam Equipes (Slide 21):** (1) testar só com a equipe; (2) explicar o protótipo antes; (3) definir critério depois do resultado; (4) construir login e telas extras; (5) deixar o primeiro teste para o último dia.

---

## 4. Análise Crítica do PersonalAgro: Como Estava vs. Como Aplicamos na Prática

### 4.1. O Que Já Tínhamos no Repositório (Vantagem Técnica)
- [`src/services/ai.js`](../../../src/services/ai.js): Orquestrador + 10 especialistas por cultura (banana, milho, feijão, soja, café, tomate, mandioca, citros, pecuária, Pronaf), suporte a áudio (Whisper) e imagem (`gemini-2.5-flash`).
- [`src/services/weather.js`](../../../src/services/weather.js) e [`src/services/janela.js`](../../../src/services/janela.js): Previsão Open-Meteo e algoritmo determinístico de melhor janela (`0–120`).
- [`src/services/field.js`](../../../src/services/field.js): Caderno de campo para registrar plantio e colheita.
- [`docs/knowledge_base/`](../../../docs/knowledge_base): Dossiês técnicos Embrapa para culturas do Cerrado.

### 4.2. O Choque de Realidade para o Desafio Escolhido
Antes das mentorias, a ideação de longo prazo (`Fases Ideações/2.0/01-CICLO-AGRO-E-ANALISE-CRITICA.md`) incluía **Produtor + NASA + IA Secundária Anônima + Supermercados + Freteiros**. Aplicando o corte de escopo dos dois PDFs:
- **Corte cirúrgico (Fica de Fora nas 48h):** O painel B2B de **freteiros e mercados** não responde ao desafio oficial (que trata especificamente de **rotação de culturas, conservação de água e saúde do solo**). Ficou apenas como frase de escalabilidade futura no pitch.
- **O que faltava construir e foi construído nesta branch (`feat/nasa-space-apps`):**
  1. **Coleta real da NASA Earth sem trava de chave:** [`scripts/fetch-nasa-goias.js`](../../../scripts/fetch-nasa-goias.js) acessando **NASA POWER (`GWETROOT`, `GWETTOP`, `PRECTOTCORR`, `T2M_MAX`, `ALLSKY_SFC_SW_DWN`)** + **Open-Meteo 14d (`ET0`)** sem precisar esperar tokens Earthdata/AppEEARS.
  2. **Motor determinístico de rotação:** [`src/services/rotation.js`](../../../src/services/rotation.js) calcula pontuação auditável de sequências em 3 etapas (`SOLOS_CERRADO × CULTURAS_CERRADO × NASA × Prioridade`), evitando que o LLM invente números (regra Slide 13 da Thaynara).
  3. **IA Secundária Anônima mantida com foco no desafio:** [`src/services/communitySignals.js`](../../../src/services/communitySignals.js) agrega sinais regionais sem qualquer dado pessoal para alertar pressões fitossanitárias locais na decisão de rotação.
  4. **Fluxo único Web + WhatsApp:** [`src/public/rotacao.html`](../../../src/public/rotacao.html) (4 cliques, mapa **NASA GIBS**, Ranking Numerado `#1/#2/#3` inspirado no Slide 14 da Thaynara) + tool `planejar_rotacao_nasa` em [`src/services/ai.js`](../../../src/services/ai.js).
  5. **Centralização de Recursos e Dados:** [`recursos-e-dados-nasa/`](../../../recursos-e-dados-nasa/README.md) com 5 CSVs prontos, JSON consolidado e catálogo completo de URLs/APIs.

### 4.3. Roteiro Resumido da Execução Final (Do Projeto ao Pitch)
- **Projeto & Escopo:** Já consolidado e testado em código nesta branch (`feat/nasa-space-apps`).
- **Testes Técnicos:** Executados e aprovados via [`scripts/test-rotacao-nasa.js`](../../../scripts/test-rotacao-nasa.js) e [`scripts/test_operacional.mjs`](../../../scripts/test_operacional.mjs).
- **Testes com Usuários (Ação da Equipe no Evento):** Seguir passo a passo o roteiro em [02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md](02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md) com 5 pessoas de fora, ajustar 1 ponto real de `v1 → v2` e preencher a Ficha de Evidências.
- **Entrega & Pitch:** Usar o roteiro cronometrado e a demonstração ao vivo (`/rotacao` + WhatsApp) detalhados em [03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md](03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md).
