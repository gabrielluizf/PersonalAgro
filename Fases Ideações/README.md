# Fases e Ideações — PersonalAgro ("Zé Agro")

Documentação evolutiva e estratégica do **PersonalAgro**, organizada por fases de maturidade do produto — do MVP atual no WhatsApp (`1.0`), passando pela arquitetura de rede agro-espacial para o **NASA Space Apps Goiânia** (`2.0`), até a visão de escala nacional e ecossistema B2B (`3.0`).

---

## Mapa Evolutivo

```mermaid
flowchart LR
    F1["Fase 1.0 - Atual\nBot WhatsApp 1:1\n(Baileys + Embrapa + 14 Tools)"] --> F2["Fase 2.0 - NASA Space Apps\nRede Agro-Espacial\n(NASA + IA Secundaria + B2B Inicial)"]
    F2 --> F3["Fase 3.0 - Escala Nacional\nEcossistema Completo\n(Multi-canal + H3 Nacional + Lakehouse)"]
```

---

## Estrutura das Fases

| Fase | Pasta | Foco Principal | Documentos |
|---|---|---|---|
| **1.0** | [1.0/](1.0/README.md) | **Estado Atual (MVP WhatsApp 1:1)** | [Diagnóstico Técnico](1.0/01-DIAGNOSTICO-TECNICO.md) · [Limitações e Gargalos](1.0/02-LIMITACOES-E-GARGALOS.md) |
| **2.0** | [2.0/](2.0/README.md) | **Evolução NASA Space Apps Goiânia** | [Ciclo Agro e Análise Crítica](2.0/01-CICLO-AGRO-E-ANALISE-CRITICA.md) · [Arquitetura e Fluxos](2.0/02-ARQUITETURA-E-FLUXOS.md) · [Balanceamento de IAs e Algoritmos](2.0/03-BALANCEAMENTO-IAS-E-ALGORITMOS.md) · [Bancos de Dados e Consultas](2.0/04-BANCOS-DE-DADOS-E-CONSULTAS.md) · [Plano Hackathon 48h](2.0/05-PLANO-HACKATHON-GOIANIA-48H.md) |
| **3.0** | [3.0/](3.0/README.md) | **Escala Nacional e Ecossistema B2B** | [Visão e Arquitetura de Escala](3.0/README.md) |

---

## Contexto da Origem
Esta organização consolida a análise do código-fonte atual da branch `v2.0` cruzada com a tese desenvolvida para o **NASA Space Apps Challenge Goiânia**: unir dados abertos da NASA e instituições brasileiras com telemetria anônima extraída das conversas reais de campo para apoiar decisões de **produtores**, **mercados/compradores** e **freteiros**.
