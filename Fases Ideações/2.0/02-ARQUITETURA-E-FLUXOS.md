# 02 — Arquitetura em Camadas, Fontes NASA e Diagramas

Arquitetura proposta em **4 camadas desacopladas** para suportar cruzamento de dados NASA + Brasil, baixa latência no WhatsApp, IA Secundária anônima e interface B2B para mercados e freteiros.

---

## 1. Arquitetura Macro (4 Camadas)

```mermaid
flowchart LR
    subgraph Canais["1. Canais de Entrada e Saida"]
        WA["WhatsApp Produtor (Baileys / Cloud API)"]
        B2B["Painel / API B2B (Mercados e Freteiros)"]
    end

    subgraph CoreIA["2. Core Conversacional (Sincrono)"]
        Orq["Fast-Path + Orquestrador"]
        Ze["IA Primaria: Ze Agro (RAG + Tools)"]
        Motor["Motor Algoritmico de Cruzamento (Risco, Oferta, Frete)"]
    end

    subgraph AsyncIA["3. Pipeline Anonimo (Assincrono Pos-Turno)"]
        San["Sanitizador PII + H3/IBGE"]
        Sec["IA Secundaria (Extrator JSON)"]
        KAnon["Agregador k-Anonimo (N >= 5)"]
    end

    subgraph Dados["4. Dados e Ingestao (Batch/Cron)"]
        Workers["Workers NASA (POWER, SMAP, GPM, MODIS, FIRMS) + Open-Meteo + Embrapa/CONAB/CEASA-GO"]
        DB[("Postgres + PostGIS + pgvector")]
        Cache[("Redis: Sessoes, Filas e Cache")]
    end

    WA <--> Orq
    Orq --> Ze
    Ze <--> Motor
    Motor <--> DB
    Ze <--> Cache
    WA -. "Evento pos-resposta" .-> Cache
    Cache --> San --> Sec --> KAnon --> DB
    Workers --> DB
    B2B <--> Motor
```

---

## 2. Fluxo da IA Secundária Anônima (Privacy by Design)

A IA Secundária **nunca roda no caminho crítico** da resposta ao produtor e **nunca recebe identificadores pessoais**.

```mermaid
sequenceDiagram
    participant U as Produtor (WhatsApp)
    participant W as Gateway WhatsApp + Ze Agro
    participant Q as Fila Redis (BullMQ)
    participant S as Sanitizador PII + Geo
    participant AI2 as IA Secundaria (Extrator JSON)
    participant DB as Schema Analitico (Sem FK p/ profiles)
    participant MV as View k-Anonima (N >= 5)

    U->>W: "Vou plantar milho em Rio Verde semana que vem"
    W-->>U: Resposta imediata com risco NASA + ZARC
    W->>Q: Enfileira {texto, cidade, semana, salted_hash}
    Q->>S: Remove telefones/nomes/valores; converte cidade -> H3/Microrregiao
    S->>AI2: Texto sanitizado (sem conta vinculada)
    AI2-->>DB: Grava sinal {intencao_plantio, milho, janela_7d}
    DB->>MV: Atualiza pulso regional (so publica se DISTINCT hash >= 5)
```

---

## 3. Catálogo de Dados Externos (Cobertura Verificada em Goiás)

| Fonte | Variáveis Principais | Cobertura em Goiás | Cadência de Ingestão | Papel no Cruzamento |
|---|---|---|---|---|
| **NASA POWER (`community=AG`)** | `PRECTOTCORR` (chuva), `ALLSKY_SFC_SW_DWN` (radiação), `T2M_MIN`/`T2M_MAX`, `RH2M`, `WS10M` | Global (~0,5°) | Diária (batch) | Balanço hídrico, evapotranspiração (ETo), graus-dia (GDD) e anomalias históricas |
| **NASA GPM IMERG** | Precipitação estimada por satélite | Global (~0,1° / ~10 km) | 6h–24h | Acumulado real de chuva (7–30d) em zonas sem estação meteorológica |
| **NASA SMAP** | Umidade superficial e de zona radicular do solo | Global (~9–36 km) | Diária / 2–3 dias | Diagnosticar se o solo **já está encharcado ou seco** antes da chuva prevista |
| **MODIS / VIIRS (AppEEARS / ORNL DAAC / GIBS)** | NDVI, EVI e tiles de satélite (WMTS) | Global (250m–500m) | 8–16 dias | Vigor da lavoura, estimativa de safra regional e camada visual no mapa |
| **NASA FIRMS** | Focos de calor e anomalias térmicas | Global (375m VIIRS) | ~3h | Alerta precoce de queimadas próximas às propriedades e pastagens |
| **Open-Meteo / ECMWF / GFS** | Previsão de 7–15 dias (chuva, temp., vento) | Global por lat/lon | 6h | Previsão futura de chuvas agressivas, geadas e janelas operacionais |
| **Embrapa AgroAPI (Agritec / ZARC / SATVeg)** | Zoneamento Agrícola de Risco Climático, cultivares, série NDVI | Brasil por município IBGE | Sazonal / Semanal | Validação oficial de janela de plantio e recomendação técnica |
| **CONAB + CEASA-GO** | Estimativas de safra, custos e cotações atacado | Brasil / Goiás | Diária / Mensal | Inteligência de preços para venda do produtor e compra de mercados |

---

## 4. Os 3 Motores Determinísticos de Decisão

1. **Motor do Produtor (Plantio & Manejo):**
   - `Risco_Plantio = f(ZARC_municipio_decendio, Umidade_SMAP_atual, Chuva_GPM_14d, Previsao_10d, Pulso_Pragas_H3)`
   - *Exemplo prático:* Produtor planeja plantar milho nos próximos dias; SMAP mostra solo acima da capacidade de campo + previsão de 10 dias com chuva intensa → flag `ALERTA_ENCHARCAMENTO_PLANTIO` → Zé Agro recomenda adiar e justifica.
2. **Motor dos Mercados / Compradores:**
   - `Indice_Oportunidade_Compra = f(Pulso_Colheita_H3, Anomalia_NDVI_safra, Tendencia_CEASA_GO_CONAB, Risco_Chuva_Colheita_10d)`
   - *Exemplo prático:* Alta concentração de colheita de tomate com tempo seco favorece qualidade e reduz preço → alerta janela ideal de compra; chuva severa na colheita sinaliza perda de qualidade/alta futura de preço.
3. **Motor dos Freteiros / Logística:**
   - `Indice_Demanda_Frete = f(Volume_Colheita_7_21d, Concentracao_Microrregiao, Risco_Chuva_Extrema_Rotas, Gap_Caminhao_H3)`
   - *Exemplo prático:* Pico de colheita em determinada microrregião com baixa oferta relatada de frete aponta oportunidade de maior remuneração e alerta sobre trechos rurais sujeitos a atoleiro.
