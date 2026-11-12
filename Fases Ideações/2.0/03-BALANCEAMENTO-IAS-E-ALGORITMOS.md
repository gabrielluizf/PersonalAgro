# 03 — Balanceamento: Algoritmos vs. IAs e Custo × Qualidade

**Regra de ouro:** *Algoritmo faz matemática, física, score e regra de negócio. IA faz compreensão de linguagem natural, visão computacional e tradução empática.* Nunca deixe o LLM calcular risco hídrico, balanço financeiro ou agregações estatísticas sozinho.

---

## 1. Matriz de Responsabilidades: Algoritmo Puro vs. IA

| Camada / Tarefa | Quem Executa | Motivo |
|---|---|---|
| Saudações, menus e detecção explícita de cultura | **Regex / Código puro** (já existe em `ai.js`) | Custo zero e latência de ~1 ms |
| ETo (Penman-Monteith via NASA POWER), Graus-Dia (GDD), balanço hídrico, score de janela (`janela.js`), contas/safra (`finance.js`), Z-score de anomalia | **Algoritmo determinístico (JS/Python + SQL)** | Zero alucinação, 100% auditável e explicável |
| Sanitização de PII (telefone, CPF, nomes), geocodificação H3/IBGE e k-anonimato (`N >= 5`) | **Código determinístico + SQL** | Garantia rígida de privacidade sem depender de prompt |
| Recuperação de conhecimento Embrapa, ZARC e Pronaf | **Busca Híbrida (`pgvector` + `tsvector`)** | Elimina envio de manuais `.md` inteiros a cada mensagem |
| Roteador ambíguo + Extrator JSON da IA Secundária | **LLM Ultra-Leve (`Structured Output`)** | Tarefa fechada, volume alto, custo mínimo por chamada |
| Atendimento principal "Zé Agro" (Tool Calling + tradução do risco NASA) | **LLM Mid-Tier Equilibrado** | Equilíbrio entre aderência a regras, uso de ferramentas e preço |
| Diagnóstico visual de fotos e sínteses complexas multi-fonte | **LLM Multimodal / High-Tier sob demanda** | Só acionado quando há mídia ou escalonamento de confiança baixa |

---

## 2. Roteamento Dinâmico (Model Cascading)

```mermaid
flowchart TD
    Msg["Mensagem Recebida"] --> T0{"Camada 0: Regex / Comandos / FAQ?"}
    T0 -- "Sim" --> Out0["Resposta Instantanea (0 tokens)"]
    T0 -- "Nao" --> T1["Camada 1: Router + Busca Hibrida (pgvector)"]
    T1 --> Plan{"Tier / Complexidade"}
    Plan -- "Degradado ou Papo Simples" --> M1["Modelo Leve (flash-lite / gpt-oss-20b)"]
    Plan -- "Consulta Tecnica / Tools" --> M2["Modelo Main (gpt-oss-120b / gemini-2.5-flash) + Motor Algoritmico"]
    M2 --> Mfmt["Modelo Format (gpt-oss-20b / flash-lite) para tom humano"]
    Plan -- "Foto ou Caso Critico VIP" --> M3["Multimodal / Pro (gemini-2.5-flash / 2.5-pro)"]
    Mfmt -. "Pos-resposta assincrono" .-> S1["IA Secundaria (flash-lite em micro-batch / Batch API)"]
```

---

## 3. Quatro Alavancas Práticas de Custo × Qualidade

1. **Trocar `.md` inteiros por RAG granular (`top-3` chunks):**
   Hoje `buildCropMessages()` envia o dossiê completo da cultura + luas + regras em todo turno. Buscar apenas os 3 trechos relevantes no `pgvector` reduz **60% a 80%** dos tokens de entrada e melhora a precisão (menos ruído no contexto).
2. **Manter a separação Decisão (`main`) vs. Redação (`format`):**
   Já iniciada em `src/services/ai.js`: o modelo mais forte escolhe os parâmetros das ferramentas; após o algoritmo devolver os números exatos, o modelo barato apenas humaniza a resposta.
3. **Batching na IA Secundária:**
   Como o observador regional é assíncrono, as mensagens sanitizadas podem ser processadas em micro-lotes ou via **Batch API** (tipicamente ~50% mais barata que inferência síncrona).
4. **Cascading por Plano e Contexto:**
   - **Free:** fast-path + RAG enxuto + modelo leve para papo simples; modelo `main` apenas quando houver necessidade real de tool.
   - **VIP / B2B (Mercados e Freteiros):** histórico maior, análise de imagens liberada e escalonamento para modelo mais robusto (`gemini-2.5-pro`) apenas em diagnósticos ambíguos ou relatórios executivos multi-fonte.
