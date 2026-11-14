# 05 — Proposta do Pitch & Consolidação das Ideias (NASA Space Apps Goiânia)

> **Documento vivo da equipe (branch `feat/nasa-space-apps`)**: reúne a tese completa do projeto **PersonalAgro ("Zé Agro")** para o desafio oficial *Resilient Crop Rotation Decision-Support Tool*, todas as camadas implementadas até aqui, o plano do deck em 6 slides (3 minutos), o roteiro de fala + demo ao vivo e a defesa técnica para perguntas dos jurados.

---

## 1. Visão Geral & Proposta de Valor Central

- **O Problema Real:** No Brasil, a maior parte das pequenas e médias propriedades rurais decide o próximo plantio sem assistência técnica contínua. Quando o calor aperta e a chuva atrasa no Cerrado goiano, repetir a mesma cultura por hábito (monocultura) esgota a umidade da zona de raiz, compacta o solo e multiplica pragas e nematoides — e o medo de plantar uma cultura alternativa sem saber **para quem vender ou como escoar** trava ainda mais a rotação.
- **Nossa Solução ("Space-to-Field-to-Chain" em 1 fluxo simples):** O **PersonalAgro (Zé Agro)** traduz observações da Terra da NASA, previsão agroclimática de 14 dias, características de solo/culturas da Embrapa e liquidez logística regional em um **Ranking Numerado (`#1`, `#2`, `#3`)** de rotação em 3 etapas, acessível em **4 cliques no navegador (`/rotacao`)** ou conversando por **texto, áudio e foto no WhatsApp**.
- **Frase-âncora da proposta:**
  > *"Não adianta entregar satélite para o produtor se ele não conseguir ler, nem mandar ele rotacionar para salvar o solo se ele não souber para quem escoar a safra. Nós fechamos os dois lados na palma da mão."*

---

## 2. Os 5 Pilares de Ideias Consolidadas neste Projeto

Cada decisão abaixo saiu das mentorias de **Ideação** e **MVP & Validação** e já possui código real e testável nesta branch:

### Pilar 1 · Observação da Terra NASA + Balanço Hídrico Futuro (Sem Trava de API Key)
- **Dados NASA POWER API (`community=AG`)** coletados para 6 polos de Goiás (**Rio Verde, Jataí, Cristalina, Itaguaru, Anápolis e Goiânia**) via `scripts/fetch-nasa-goias.js`:
  - `GWETROOT` (umidade na zona da raiz, traduzida para o produtor como *"Caixa d'Água do Solo na Raiz"*).
  - `GWETTOP` (umidade superficial — usada para manejo e trafegabilidade na colheita/escoamento).
  - `PRECTOTCORR` (chuva dos últimos 30 dias), `T2M_MAX`/`T2M_MIN` (contagem de dias de calor extremo `≥ 34 °C`) e `ALLSKY_SFC_SW_DWN` (radiação solar).
- **Camadas Visuais NASA GIBS WMTS** integradas ao mapa Leaflet em `/rotacao`:
  - `MODIS_Terra_NDVI_8Day` (`Level9`) — vigor vegetativo.
  - `SMAP_L4_Analyzed_Surface_Soil_Moisture` (`Level6`) — umidade superficial do solo por satélite.
- **Complemento de Futuro (Open-Meteo 14d FAO):** previsão dos próximos 14 dias de chuva e evapotranspiração de referência (`ET0`), compondo o saldo hídrico futuro onde a observação satelital olha o estado presente/passado.
- **Resiliência offline para campo/palco:** baseline real armazenado em `src/data/nasa_goias_baseline.json` e `.csv` (plus pacote organizado em `recursos-e-dados-nasa/`).

### Pilar 2 · Motor Determinístico de Rotação & Saúde do Solo (`src/services/rotation.js`)
- **Zero alucinação matemática:** a IA generativa **nunca** calcula pontuações nem datas de cabeça. Toda pontuação (`25..97`) roda em código auditável combinando:
  - 4 classes de solo do Cerrado (`SOLOS_CERRADO`: argiloso fértil, médio de cerrado, arenoso seco, degradado/compactado) + 11 culturas e plantas de cobertura (`CULTURAS_CERRADO`: soja, milho, feijão, sorgo granífero, mandioca, tomate, pasto fraco, braquiária, crotalária, girassol e gergelim).
  - **Comparativo explícito de Monocultura vs. Rotação:** antes de listar os 3 melhores planos (`#1 Recomendado`, `#2 Alternativa Forte`, `#3 Opção Conservadora`), mostra exatamente quanto de água o produtor perde e quais pragas concentra se repetir a mesma família botânica.
  - **Indicadores claros para decisão:** `%` de água conservada, `t/ha` de palhada acumulada, saldo natural de nitrogênio (`kg/ha`), profundidade máxima de raiz (`cm`) e janela prática de plantio.

### Pilar 3 · Escoamento da Produção & Liquidez Regional Integrada (`CANAIS_ESCOAMENTO_GOIAS`)
- **A dor invisível que destrava a adoção:** o maior freio da rotação no campo não é falta de informação agronômica — é o risco comercial e logístico.
- **Como funciona na prática:** dentro de cada cartão do ranking `#1, #2, #3` (na web e no WhatsApp), o motor calcula `calcularEscoamentoPlano` cruzando:
  1. **Corredores rodoviários/ferroviários e compradores reais de cada polo goiano:** cooperativas/confinamentos/etanol de milho em Rio Verde e Jataí; beneficiadoras e eixo DF/Sudeste em Cristalina; CEASA-GO, compras públicas **PAA/PNAE (merenda/CONAB)**, feiras e farinheiras em Itaguaru/Goiânia; Porto Seco & DAIA em Anápolis.
  2. **Condição logística física da colheita:** usa ciclo da cultura + umidade superficial da NASA (`GWETTOP`) para mostrar se a cultura escalonada foge do pico de chuva pesada (estrada vicinal atolada) e do "apagão de frete" da safra principal.
  3. **Saturação regional:** compara com a cultura dominante da microrregião no pulso comunitário para não empurrar todo mundo para o mesmo funil de venda.

### Pilar 4 · Pulso Regional Anônimo ("Waze do Agro" sem PII — `src/services/communitySignals.js`)
- Cada simulação (web ou WhatsApp) alimenta um termômetro coletivo de microrregião com **zero dados pessoais** (nunca salva telefone, nome, JID ou endereço exato).
- Retorna alertas fitossanitários agregados e culturas mais consultadas na região, evitando que toda a microrregião plante e colha exatamente a mesma coisa ao mesmo tempo.

### Pilar 5 · Acessibilidade Extrema, Adaptação de Linguagem & Guardrails (`src/services/ai.js`, `whatsapp.js`, `abuso.js`)
- **Dois canais que conversam com o mesmo motor:**
  - **Web (`/rotacao`):** 1 tela sem cadastro/login, pensada para celular (4 cliques + mapa satélite + exportação CSV + botão "Enviar Plano #1 no WhatsApp").
  - **WhatsApp (Zé Agro):** texto, áudio transcrito via Whisper (`whisper-large-v3`) com **resposta em áudio (nota de voz)** e análise visual de fotos de plantas via `gemini-2.5-flash` (`planejar_rotacao_nasa`).
- **Adaptação automática à forma de fala do usuário (`detectarEstiloUsuario`):**
  - **Modo Da Roça / Coloquial:** linguagem simples e acolhedora para o dia a dia do produtor.
  - **Modo Formal / Técnico:** se um agrônomo, cooperativa ou jurado escrever formalmente, remove automaticamente bordões informais e adota precisão técnica direta.
  - **Modo Áudio (`isAudio` + `limparTextoParaFala`):** adapta frases curtas para voz e converte siglas (`t/ha` → *toneladas por hectare*, `kg/ha` → *quilos por hectare*, `mm` → *milímetros*, `#1` → *opção 1*) removendo emojis e URLs antes do TTS.
- **4 Camadas de Guardrails:**
  1. **Pré-LLM determinístico (`verificarGuardrailInput`):** bloqueia *prompt injection / jailbreak* e pedidos ilegais de defensivos sem receita ou fora de bula antes mesmo de gastar tokens.
  2. **Agronômico/Veterinário (`TRUST_RULE` + `CONFIANCA_RULE`):** nunca inventa dose/princípio ativo fora da base, proíbe sugestão *off-label*, informa nível de confiança e gera resumo técnico (`FALAR COM TECNICO`) para levar ao agrônomo/Emater.
  3. **Cálculos e localidade auditáveis (`rotation.js`, `finance.js`, `janela.js`, `CITY_RULE`):** o LLM não inventa números climáticos nem adivinha município.
  4. **Anti-abuso e LGPD (`abuso.js`, `/rotacao` sem PII):** ignora grupos, aplica limite de rajadas/mídias/áudios > 3 min e permite `APAGAR MEUS DADOS`.

---

## 3. Estrutura Sugerida do Deck (6 Slides para Pitch de 3 Minutos)

| Slide | Tempo | Mensagem Principal na Tela | Visual Recomendado |
| :--- | :--- | :--- | :--- |
| **1. Capa & Dor Real** | `0:00 – 0:30` | **80% dos produtores sem assistência contínua + medo de rotacionar sem escoamento.** | Foto contrastada de solo rachado/monocultura vs. número grande (`80%`). |
| **2. Nossa Solução** | `0:30 – 1:00` | **PersonalAgro ("Zé Agro"): NASA Earth + Embrapa + Escoamento em 4 cliques ou WhatsApp.** | Diagrama simples: *Satélite NASA + Solo → Motor Determinístico → Web / WhatsApp*. |
| **3. Como Usamos NASA Earth** | `1:00 – 1:30` | **`GWETROOT`, `GWETTOP`, `PRECTOTCORR`, `T2M_MAX` (POWER) + `MODIS NDVI` & `SMAP` (GIBS) + Open-Meteo 14d `ET0`.** | Captura real do mapa em `/rotacao` com camadas MODIS/SMAP ligadas sobre Goiás. |
| **4. Demo Ao Vivo (O Pulo do Gato)** | `1:30 – 2:10` | **Ranking `#1, #2, #3` + Comparação de Monocultura + Bloco de Escoamento & Liquidez Local + WhatsApp.** | Demonstração ao vivo de `/rotacao` + áudio/texto no WhatsApp (com 1 print de backup). |
| **5. Validação em Campo (`v1 → v2`)** | `2:10 – 2:40` | *"Testamos com X pessoas de fora: na v1 travaram em Y, mudamos Z e na v2 X/5 concluíram."* | Comparativo *Antes (v1) vs. Depois (v2)* da Ficha de Evidências + citação real. |
| **6. Impacto, Escala & Transparência** | `2:40 – 3:00` | **O que já roda ao vivo, privacidade sem PII, guardrails e visão regional para Goiás.** | Mapa dos 6 polos goianos + resumo "O que é ao vivo hoje vs. evolução Fase 3". |

---

## 4. Perguntas Difíceis da Banca (Q&A Pronto)

1. **"Por que os dados da NASA em nível regional (`~50 km`) ajudam um produtor pequeno de 5 hectares?"**
   - Porque cruzamos a anomalia regional da NASA (`GWETROOT` na zona de raiz, ondas de calor e chuva 30d) com o **tipo de solo informado no talhão** (`argiloso`, `arenoso`, `compactado`) e a **previsão de 14 dias**. Mesmo sem estação meteorológica na propriedade, a tendência hídrica da microrregião calibra a decisão do produtor.
2. **"Qual o risco de a IA alucinar uma recomendação agrícola ou dosagem perigosa?"**
   - Zero no cálculo e protegido no texto: o ranqueamento de rotação, água, palhada, nitrogênio e escoamento é **100% código determinístico** em `rotation.js`. A IA generativa apenas interpreta a conversa no WhatsApp, aciona a ferramenta com parâmetros reais, adapta o tom (roça, formal ou áudio) e obedece guardrails rígidos que proíbem inventar doses de defensivos ou sugestões fora de bula.
3. **"Por que incluir escoamento da produção num desafio de rotação de culturas?"**
   - Porque rotação no papel não vira prática no campo se o produtor não tiver segurança de venda. Ao mostrar junto do plano `#1` que em Rio Verde há compra imediata de sorgo para confinamentos/ração e que em Itaguaru/Goiânia há absorção via CEASA-GO e PAA/PNAE fora do pico de chuva da soja, eliminamos a barreira econômica da adoção.
4. **"O que é real ao vivo hoje vs. pré-carregado no protótipo?"**
   - São **100% ao vivo**: o motor de cálculo de rotação e escoamento (`POST /api/rotacao/simular`), as camadas visuais **NASA GIBS** no mapa, o pulso comunitário anônimo, o exportador CSV, a transcrição/voz e resposta do **Zé Agro** no WhatsApp e os guardrails. A série histórica dos últimos 30 dias da **NASA POWER** + previsão **14d** dos 6 polos fica sincronizada via script (`fetch-nasa-goias.js`) em JSON/CSV local para responder instantaneamente mesmo em área rural com internet instável.

---

## 5. Atalhos Relacionados neste Kit

- [00 — Análise Completa dos PDFs e Desafio](00-ANALISE-COMPLETA-PDFS-E-DESAFIO.md)
- [01 — Corte de Escopo e NASA Earth](01-CORTE-DE-ESCOPO-E-NASA-EARTH.md)
- [02 — Roteiro de Teste (5 min) e Ficha de Evidências](02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md)
- [03 — Roteiro de Pitch e Demo Ao Vivo](03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md)
- [04 — Divisão de Tasks para 3 Programadores](04-DIVISAO-DE-TASKS-3-DEVS.md)
- [Catálogo de Sites, APIs, CSVs e JSONs (`recursos-e-dados-nasa/`)](../../../recursos-e-dados-nasa/README.md)
