# 01 — Corte de Escopo (48h) e Acesso Prático ao NASA Earth

Guia prático aplicando os métodos das mentorias (**Roldão Barros — Ideação** e **Thaynara Mábille — MVP & Validação**) ao **PersonalAgro ("Zé Agro")** no desafio oficial escolhido do **NASA Space Apps Challenge Goiânia**.

---

## 1. O Desafio Oficial e a Regra de Ouro do Escopo

- **Tema oficial:** Ferramenta de apoio à decisão de **rotação de culturas** que fortaleça a **saúde do solo**, conserve **água** e ajude o produtor a se adaptar a extremos climáticos combinando **NASA Earth observations + solo local + características das culturas + prioridades do produtor**.
- **Regra do Roldão (Slide 9):** *"Ganha quem entrega uma funcionalidade principal impecável e demonstrável, e não quem tenta programar 10 recursos pela metade."*
- **Regra da Thaynara (Slide 10):** *"Se não ajuda a testar a hipótese do desafio, não entra no MVP."*

---

## 2. Matriz "Faz de Verdade / Finge (Pré-Carrega) / Fica de Fora"

| FAZ DE VERDADE (Implementado nesta branch) | FINGE / PRÉ-CARREGA (Para Demo à Prova de Falhas) | FICA DE FORA DAS 48H (Vai só no Slide de Visão) |
|---|---|---|
| • Coleta real da **NASA POWER API** (`GWETROOT`, `GWETTOP`, `PRECTOTCORR`, `T2M_MAX`, `ALLSKY_SFC_SW_DWN`) + **Open-Meteo 14d (`ET0`)** via `scripts/fetch-nasa-goias.js`.<br>• Motor determinístico `src/services/rotation.js` que calcula risco de monocultura + Ranking Numerado (`#1`, `#2`, `#3`) de rotação.<br>• Tool `planejar_rotacao_nasa` integrada em `src/services/ai.js` no WhatsApp.<br>• Simulador Web de 1 tela sem login em `GET /rotacao` com mapa Leaflet + camadas NASA GIBS. | • Base pré-carregada real dos últimos 30 dias em `src/data/nasa_goias_baseline.json` e `.csv` (garante resposta instantânea mesmo se o Wi-Fi do evento oscilar).<br>• Sinais regionais iniciais pré-povoados em `src/data/community_signals.json` (e atualizados a cada nova simulação sem guardar dados pessoais).<br>• Uso sem cadastro/login na tela `/rotacao`. | • Marketplace / Painel de Freteiros e Supermercados (fica apenas como visão futura no pitch).<br>• Cadastro, login, senha, cobrança Pix.<br>• Pipeline pesado com Redis, BullMQ, PostgreSQL PostGIS completo.<br>• Download e processamento de GeoTIFF bruto em tempo real.<br>• Configurações, múltiplos idiomas e "e se...". |

---

## 3. NASA Earth: O Que Funciona AGORA (Sem Trava de API Key)

Nem toda plataforma da NASA libera acesso imediato para consultas síncronas em 48h:

| Fonte / API NASA | Acesso Imediato? | O Que Entrega para o Desafio | Nossa Decisão nas 48h |
|---|---|---|---|
| **NASA POWER API (`power.larc.nasa.gov/api/temporal/daily/point`)** | ✅ **Sim — 100% aberta, sem chave, JSON instantâneo** | `GWETROOT` (umidade na zona da raiz, 0–1), `GWETTOP` (umidade superficial), `PRECTOTCORR` (chuva), `T2M_MAX`/`T2M_MIN` (calor extremo), `ALLSKY_SFC_SW_DWN` (radiação) | **USAR COMO FONTE PRINCIPAL.** Alimenta os 6 polos de Goiás via `scripts/fetch-nasa-goias.js`. |
| **NASA GIBS WMTS (`gibs.earthdata.nasa.gov/wmts/epsg3857/best/...`)** | ✅ **Sim — 100% aberta, tiles XYZ sem chave** | Camadas visuais reais de satélite sobre Goiás:<br>• `MODIS_Terra_NDVI_8Day` (nível máximo `9`)<br>• `SMAP_L4_Analyzed_Surface_Soil_Moisture` (nível máximo `6`) | **USAR NO MAPA DE `/rotacao`.** Permite alternar camadas reais da NASA direto no Leaflet. |
| **Open-Meteo Agro Forecast (`api.open-meteo.com`)** | ✅ **Sim — 100% aberta, sem chave** | Previsão de 14 dias de chuva, temperatura e **ET0 FAO** (evapotranspiração de referência) | **COMPLEMENTAR A NASA.** NASA dá o estado atual do solo/passado; Open-Meteo dá o balanço hídrico futuro de 14 dias. |
| **NASA AppEEARS / Earthdata Login / LAADS DAAC** | ⚠️ **Lento para hackathon** (exige conta Earthdata, Bearer token, fila assíncrona de jobs e recortes GeoTIFF) | Sub-recortes de MODIS/SMAP de alta granularidade | **DEIXAR PARA FASE 3.0.** Não arriscar travar o backend esperando job assíncrono em 48h. |

---

## 4. Vibecoding com Responsabilidade (Regras da Mentoria)

1. **IA nunca faz conta agronômica ou climática de cabeça:** Toda pontuação (`score_resiliencia`, `economia_agua_pct`, `balanco_nitrogenio_kg_ha`, `janela_plantio`) roda em código determinístico auditável em `src/services/rotation.js`, nunca inventada pelo LLM.
2. **Transparência total para os jurados:** Se perguntarem no pitch, explicar com clareza:
   - *Real ao vivo:* cálculos do motor de rotação, resposta do Zé Agro no WhatsApp, atualização de sinais regionais anônimos, camadas de mapa NASA GIBS.
   - *Pré-carregado com dados reais:* série dos últimos 30 dias da NASA POWER + previsão de 14 dias dos 6 polos de Goiás armazenados em `src/data/nasa_goias_baseline.json`/`.csv` via `scripts/fetch-nasa-goias.js` (para zero risco de latência na demo).
3. **Nenhuma chave de API exposta:** Nunca commitar `.env`, tokens Groq/Gemini/Supabase nem credenciais.

---

## 5. O Que Já Foi Feito vs. O Que Falta Fazer no Evento

- **Já construído nesta branch (`feat/nasa-space-apps`):**
  1. Ingestor NASA POWER + Open-Meteo 14d (`scripts/fetch-nasa-goias.js`) com baseline real gerado em `src/data/nasa_goias_baseline.json` e `.csv`.
  2. Termômetro regional anônimo (`src/services/communitySignals.js` + `src/data/community_signals.json`).
  3. Motor determinístico de rotação (`src/services/rotation.js`).
  4. Tool `planejar_rotacao_nasa` conectada ao Zé Agro no WhatsApp (`src/services/ai.js`).
  5. Tela web de 1 página sem login (`GET /rotacao`, `GET /api/rotacao/cidades`, `POST /api/rotacao/simular`).
  6. Suíte de testes automatizados (`scripts/test-rotacao-nasa.js`).
- **O que falta a equipe executar agora (fator vencedor no domingo):**
  1. Rodar `npm start` (ou `node -e "import('./src/server.js').then(m => m.startServer())"`) e abrir `/rotacao` no celular.
  2. Aplicar o **Teste de 5 Minutos com 5 pessoas de fora da equipe** (mentores, colegas de outras equipes, ou produtor conhecido).
  3. Anotar onde travaram na `v1` e fazer **1 ajuste visível para a `v2`** (ex.: texto de botão, ordem de informação ou explicação de métrica).
  4. Gravar vídeo/prints do antes (`v1`) e depois (`v2`) para mostrar no Pitch.
