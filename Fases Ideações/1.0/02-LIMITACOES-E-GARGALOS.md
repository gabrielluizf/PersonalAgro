# 02 — Limitações e Gargalos da Fase 1.0

Os pontos abaixo explicam por que a arquitetura `1.0` funciona bem para atendimento 1:1, mas **trava** quando o objetivo passa a ser cruzamento com dados da NASA, inteligência coletiva anônima e atendimento à cadeia (mercados e freteiros).

---

## Matriz de Gargalos Técnicos

| Área | Como está na 1.0 | Gargalo / Risco | O que precisa mudar na 2.0 |
|---|---|---|---|
| **Histórico de Chat** | `userSessions = new Map()` na RAM (`MAX_SESSIONS = 1000`, 10 msgs) em `whatsapp.js` | Se o PM2 reiniciar, o bot esquece todas as conversas ativas; não escala para múltiplos processos | Mover sessões e locks (`processingUsers`) para **Redis** com TTL |
| **Dados Operacionais** | Arquivos JSON em `data/` via `opsStore.js` (`field_records`, `reminders`, `finance_accounts`) | Sem concorrência segura, sem query relacional/agregação e presos ao disco de uma única máquina | Migrar para tabelas reais no **PostgreSQL (Supabase)** |
| **Base de Conhecimento (RAG)** | `.md` da Embrapa e `luas_plantio.md` carregados inteiros no `systemPrompt` (`buildCropMessages`) | Alto consumo de tokens de entrada (2k–4k por turno) e incapacidade de escalar para dezenas de boletins NASA/ZARC | Indexar por chunks em **`pgvector` + `tsvector` (Busca Híbrida)** |
| **Clima e Solo** | `weather.js` usa apenas nome de cidade (`city` texto livre) na Open-Meteo para 7 dias | Sem coordenadas/malha espacial (IBGE/H3), sem umidade real de solo, sem série histórica e sem janela de 10–15+ dias | Ingestão batch de **NASA POWER, SMAP, GPM, FIRMS** + previsão estendida + **ZARC** |
| **Mercado Regional** | `market.js` faz scraping apenas da **CEASA-PR** (`celepar7.pr.gov.br`) | Cotações do Paraná não refletem os preços praticados em **Goiás (CEASA-GO)** e no Cerrado | Integrar **CEASA-GO** e **CONAB** com séries históricas no banco |
| **Memória e Telemetria** | Campo `notes` em `profiles` (texto livre com últimas 10 linhas) | Impossível extrair tendências regionais anônimas sobre pragas, intenção de plantio ou colheita | Pipeline assíncrono com **IA Secundária**, sanitização de PII e **k-anonimato** |
| **Canal Único** | Apenas WhatsApp via Baileys (`@whiskeysockets/baileys`) | Risco operacional de banimento em escala (já mapeado em `docs/06-SECURITY.md`) e ausência de interface B2B | Adaptador multi-canal (Cloud API / WABA quando aplicável) + **Painel Web B2B** |
