# 05 — Plano Tático para o NASA Space Apps Goiânia (48h)

Recorte enxuto para entregar uma demonstração ao vivo sólida em 48 horas usando a base já funcional do **PersonalAgro** como motor de entrada.

---

## 1. O que NÃO fazer no Hackathon
- Não reescrever o gateway do WhatsApp do zero.
- Não tentar construir um marketplace transacional completo de fretes/pagamentos em 2 dias.
- Não consultar APIs pesadas da NASA (ex.: AppEEARS) de forma síncrona durante a conversa do WhatsApp.

---

## 2. Os 4 Entregáveis do MVP Vencedor

1. **Ingestor Batch para Polos de Goiás:**
   - Municípios-alvo iniciais: Goiânia, Anápolis, Rio Verde, Jataí, Cristalina e Itaguaru.
   - Script agendado puxando:
     - **NASA POWER (`community=AG`)**: chuva histórica, temperatura, radiação solar e balanço hídrico recente.
     - **NASA SMAP / MODIS NDVI** (via AppEEARS / ORNL DAAC pré-carregados): umidade atual do solo e vigor da vegetação.
     - **NASA FIRMS**: focos de calor próximos em tempo quase real.
     - **Open-Meteo (10–14 dias)** + **ZARC / CONAB / CEASA-GO**.
2. **Nova Tool no Zé Agro (`avaliar_risco_plantio_nasa`):**
   - Plugada no `TOOLS` de `src/services/ai.js`.
   - Ao receber *"Quero plantar milho semana que vem em Rio Verde, dá bom?"*, o motor cruza umidade SMAP + chuva prevista 10d + ZARC + sinais regionais anônimos e responde em texto ou áudio no WhatsApp.
3. **Worker da IA Secundária Anônima:**
   - Pós-resposta, sanitiza a mensagem (sem telefone/nome), classifica com modelo leve em JSON (`intencao_plantio`, `praga`, `colheita`, `frete`) e salva em `anonymous_field_signals`.
4. **Painel Web "Radar do Cerrado" (1 página, 3 abas + NASA GIBS):**
   - Mapa interativo (Leaflet + tiles **NASA GIBS WMTS**) sobre Goiás:
     - **Aba Campo / Produtor:** umidade SMAP, focos FIRMS e risco hídrico/climático.
     - **Aba Termômetro Social (IA Secundária):** painel ao vivo com sinais regionais anônimos extraídos das conversas do WhatsApp.
     - **Aba Cadeia (Mercados & Freteiros):** ranking de oportunidades de compra (melhor época/região) e janelas de pico de frete com risco climático nas rotas.

---

## 3. Roteiro da Demonstração Ao Vivo
1. **No palco:** Um membro da equipe manda um **áudio no WhatsApp** para o Zé Agro dizendo que vai plantar milho na próxima semana em uma região de Goiás com chuva agressiva prevista e solo já úmido.
2. **Em segundos:** O Zé Agro responde no WhatsApp em áudio/texto emitindo o alerta preventivo com base no cruzamento entre solo (SMAP), histórico (POWER) e previsão de 10 dias.
3. **No telão:** O painel **Radar do Cerrado** atualiza ao vivo o contador anônimo daquela microrregião (sem nenhum telefone exposto) e recalcula o ranking de oportunidades para mercados e freteiros.
