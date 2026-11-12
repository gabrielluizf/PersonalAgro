# 01 — Diagnóstico Técnico da Base Atual (Fase 1.0)

Raio-X completo de como o **PersonalAgro ("Zé Agro")** funciona hoje no código-fonte.

---

## 1. Arquitetura Atual em Produção

```mermaid
flowchart TB
    WA["WhatsApp Produtor"] <-->|"Baileys (@whiskeysockets/baileys)"| GW["whatsapp.js (RAM: userSessions, processingUsers)"]
    GW --> SUB["subscription.js (Cota 20 VIP + 30 Degradado)"]
    SUB --> SUP[("Supabase: tabela profiles")]
    GW --> AI["ai.js (Fast-Path + Orquestrador + 10 Especialistas + 14 Tools)"]
    AI --> KB["docs/knowledge_base/*.md (Carregados inteiros na RAM)"]
    AI --> PROV["provedores.js (Failover: Groq -> Gemini -> Cerebras)"]
    AI --> EXT["APIs Externas (Open-Meteo, wttr.in, CEASA-PR, Brave)"]
    AI --> OPS["opsStore.js (JSONs locais em data/)"]
    CRON["broadcast.js (Cron 06:00 BRT)"] --> WA
    EXP["server.js (Express /ping e /qr?token=...)"] --> GW
```

---

## 2. Stack e Componentes Verificados no Repositório

| Camada | Implementação Atual | Arquivos Principais |
|---|---|---|
| **Runtime e Servidor** | Node.js (ES Modules), Express v5 (`/ping`, `/qr?token=...` com rate limit em memória) sob PM2 | `index.js`, `src/server.js`, `ecosystem.config.cjs` |
| **Mensageria** | `@whiskeysockets/baileys` (não-oficial), ignora grupos (`@g.us`), simula digitação humanizada (`sendHumanLike`) | `src/services/whatsapp.js` |
| **Provedores LLM** | Failover OpenAI-compatível (`Groq` → `Gemini` → `Cerebras`) com cooldown automático por tipo de erro HTTP | `src/services/provedores.js` |
| **Modelos de Texto** | Groq `openai/gpt-oss-20b` (`router`/`format`/`leve`) e `openai/gpt-oss-120b` (`main`); fallback Gemini `2.0-flash` / `2.0-flash-lite` e Cerebras `qwen-3.8-27b` / `gpt-oss-120b` | `src/services/provedores.js`, `src/services/ai.js` |
| **Multimodalidade** | Áudio via Groq `whisper-large-v3` + TTS gratuito via Google Translate (`googleTTSFetch`); Visão via `gemini-2.5-flash` (`analyzeCropImage`) | `src/services/ai.js` |
| **Banco de Dados** | Supabase PostgreSQL com RLS habilitado armazenando apenas `profiles` (`whatsapp_number`, `plan_type`, `selected_crop`, `crop_variety`, `city`, `notes`, `proactive_optin`, `messages_used`, `quota_reset_at`) | `src/config/supabase.js`, `src/services/database.js`, `scratch/*.sql` |
| **Armazenamento Local** | JSONs locais em `data/` para caderno de campo, lembretes, contas, histórico CEASA, fallback de cota e log de uso de IA | `src/services/opsStore.js`, `data/` |
| **Monetização e Admin** | 20 consultas grátis/30d + até 30 em modo econômico (`LIMITE_DEGRADADO = 50`); VIP R$ 84,99 via Mercado Pago/Pix; comandos admin (`/stats`, `/vip`, `/custos`, etc.) | `src/middlewares/subscription.js`, `src/services/pagamentos.js`, `src/services/cobranca.js`, `src/services/admin.js` |

---

## 3. Pontos Fortes já Construídos

1. **Roteamento Multi-Agente com Economia de Tokens:**
   - `respostaInstantanea()` responde saudações puras com **0 tokens de IA**.
   - `detectRouteFast()` usa regex compiladas na inicialização para rotear sem gastar chamada de LLM quando a cultura já está explícita.
   - `orchestratorAgent()` usa modelo leve apenas nos casos ambíguos, despachando para **10 especialistas** (`BANANA`, `MILHO`, `FEIJAO`, `SOJA`, `CAFE`, `TOMATE`, `MANDIOCA`, `CITROS`, `BOI`, `PRONAF`) + `GERAL`.
   - Padrão em 2 etapas para tools: modelo `main` escolhe e executa a ferramenta; modelo `format` (mais barato) formula a resposta final no tom do Zé Agro.
2. **Conjunto Sólido de 14 Ferramentas (`TOOLS` em `src/services/ai.js`):**
   - **Clima e Manejo:** `consultar_clima` (Open-Meteo 7 dias + fallback `wttr.in`), `melhor_janela` (`janela.js` para pulverizar, plantar, colher e irrigar) e fase da lua em tempo real (`moon.js`).
   - **Mercado e Insumos:** `consultar_preco_ceasa` (`market.js`) e `buscar_produto_real` (`shopping.js` com catálogo curado + Brave Search + extração de imagem).
   - **Gestão Operacional:** `registrar_campo`, `resumo_campo` (+ `EXPORTAR CSV`), `calcular_safra`, `relacao_troca`, `comparar_aplicacao`, `contas` e `lembretes`.
   - **Memória:** `memorizar_perfil_plantio`, `memorizar_cidade` e `memorizar_nota`.
3. **Proatividade e Privacidade Básica:**
   - Broadcast diário às 06:00 BRT (`broadcast.js`) combinando previsão, alertas de geada/veranico/chuva, lua, dica do dia e digest de contas/lembretes.
   - Autoatendimento LGPD (`APAGAR MEUS DADOS`) e resumo para técnico (`FALAR COM TECNICO`).
