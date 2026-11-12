# 04 — Bancos de Dados, Schemas e Consultas

Como o projeto já utiliza **Supabase (PostgreSQL)**, a estratégia com melhor relação simplicidade/custo/poder é consolidar o núcleo transacional, geoespacial, vetorial e de séries diárias no **PostgreSQL (`postgis` + `pgvector`)**, somado ao **Redis** para estado volátil/filas.

---

## 1. Mapa de Armazenamento

| Banco / Serviço | O que armazena | Substitui o quê da Fase 1.0 | Papel na Fase 2.0 |
|---|---|---|---|
| **PostgreSQL (Supabase) + `postgis` + `pgvector`** | Perfis, caderno de campo, contas, lembretes, malha espacial (IBGE/H3), séries NASA/clima, cotações CEASA-GO/CONAB, chunks Embrapa/ZARC e sinais anônimos | JSONs locais do `opsStore.js` e leitura bruta dos `.md` | Banco único ACID + consultas espaciais (`ST_DWithin`) + busca híbrida vetorial/textual (`< 20 ms`) |
| **Redis (Upstash ou container no VPS)** | Histórico das últimas 10–15 msgs (`TTL 24h`), locks distribuídos, cache quente de clima/CEASA e filas (`BullMQ`) | `userSessions = new Map()` e `processingUsers = new Set()` em RAM | Persistência entre restarts do PM2 e desacoplamento assíncrono da IA Secundária |
| **Object Storage (R2 / Supabase Storage)** | CSVs exportados e fotos/áudios com política de auto-exclusão (24h–7d por LGPD) | Pasta local `.tmp/` | Armazenamento temporário seguro; evitar salvar GeoTIFF bruto quando séries numéricas bastarem |

---

## 2. Schemas e Isolamento de Privacidade

- **Schema Operacional (PII protegido por RLS):** `profiles`, `field_records`, `reminders`, `finance_accounts`, `subscriptions`.
- **Schema Geo-Climático e Mercado (Público/Compartilhado):**
  - `regions` (`region_id`, `municipio_ibge`, `nome`, `uf`, `microrregiao`, `h3_res5`, `geom GEOGRAPHY(MultiPolygon, 4326)`)
  - `nasa_climate_daily` *(particionada por mês/ano)*: `region_id`, `date`, `rain_gpm_mm`, `rain_power_mm`, `soil_moisture_smap`, `temp_min`, `temp_max`, `solar_rad`, `ndvi_modis`, `fire_alerts_firms`
  - `weather_forecast_daily` (`region_id`, `forecast_date`, `rain_prob`, `rain_mm`, `temp_min`, `temp_max`, `wind_kmh`)
  - `market_prices` (`source`, `product`, `region_id`, `price_min`, `price_avg`, `price_max`, `date`)
- **Schema Conhecimento (`pgvector`):**
  - `knowledge_chunks` (`id`, `source`, `crop`, `content`, `embedding vector(768)`, `fts tsvector`)
- **Schema Telemetria Anônima (ZERO FK para `profiles`!):**
  - `anonymous_field_signals` (`id`, `h3_res6`, `microrregiao_id`, `crop`, `category`, `severity`, `window_start`, `window_end`, `reporter_hash_weekly`, `created_at`)
  - **Materialized View `mv_regional_pulse`:** só expõe clusters com `COUNT(DISTINCT reporter_hash_weekly) >= 5`.

---

## 3. Padrões de Consulta (SQL)

### 1) Cruzamento Rápido para o Produtor (`< 20 ms`)
```sql
SELECT
  f.forecast_date,
  f.rain_mm,
  f.rain_prob,
  n.soil_moisture_smap,
  n.ndvi_modis,
  n.fire_alerts_firms,
  p.signals_summary
FROM weather_forecast_daily f
JOIN nasa_climate_daily n
  ON n.region_id = f.region_id
 AND n.date = CURRENT_DATE - 1
LEFT JOIN mv_regional_pulse p
  ON p.microrregiao_id = (SELECT microrregiao FROM regions WHERE region_id = $1)
 AND p.crop = $2
WHERE f.region_id = $1
  AND f.forecast_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 10
ORDER BY f.forecast_date ASC;
```

### 2) Agregação com K-Anonimato (`mv_regional_pulse`)
```sql
SELECT
  microrregiao_id,
  crop,
  category,
  COUNT(DISTINCT reporter_hash_weekly) AS produtores_unicos,
  MODE() WITHIN GROUP (ORDER BY severity) AS severidade_predominante
FROM anonymous_field_signals
WHERE created_at >= NOW() - INTERVAL '7 days'
GROUP BY microrregiao_id, crop, category
HAVING COUNT(DISTINCT reporter_hash_weekly) >= 5;
```

### 3) RAG Híbrido no `pgvector` (Semântica + Palavra Exata)
```sql
WITH semantico AS (
  SELECT id, content, 1 - (embedding <=> $1::vector) AS sim
  FROM knowledge_chunks
  WHERE crop = $2 OR crop = 'GERAL'
  ORDER BY embedding <=> $1::vector
  LIMIT 10
),
textual AS (
  SELECT id, ts_rank_cd(fts, plainto_tsquery('portuguese', $3)) AS rank_txt
  FROM knowledge_chunks
  WHERE (crop = $2 OR crop = 'GERAL')
    AND fts @@ plainto_tsquery('portuguese', $3)
  LIMIT 10
)
SELECT COALESCE(s.id, t.id) AS id,
       s.content,
       (COALESCE(s.sim, 0) * 0.7 + COALESCE(t.rank_txt, 0) * 0.3) AS score
FROM semantico s
FULL OUTER JOIN textual t ON t.id = s.id
ORDER BY score DESC
LIMIT 3;
```
