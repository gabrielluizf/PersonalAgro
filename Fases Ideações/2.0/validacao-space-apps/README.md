# Kit Space Apps Goiânia — Análise dos PDFs, Escopo, Validação e Pitch

Esta pasta reúne toda a adaptação prática das duas palestras de mentoria (**Ideação — Roldão Barros Jr.** e **MVP & Validação — Thaynara Mábille**) para a entrega do **PersonalAgro ("Zé Agro")** no desafio de **Rotação de Culturas & Resiliência do Solo**.

## Ordem de Leitura e Uso pela Equipe

1. [00 — Análise Completa dos PDFs e Aplicação ao Desafio](00-ANALISE-COMPLETA-PDFS-E-DESAFIO.md) — extração passo a passo dos slides de Ideação e Validação + análise comparativa do PersonalAgro + plano ponta a ponta (projeto, escopo, testes, entrega e pitch).
2. [01 — Corte de Escopo (48h) e Acesso Prático ao NASA Earth](01-CORTE-DE-ESCOPO-E-NASA-EARTH.md) — matriz *Faz / Finge / Fica de Fora* e justificativa técnica das APIs abertas sem chave (**NASA POWER** + **NASA GIBS** + **Open-Meteo 14d**).
3. [02 — Kit Completo de Validação (Roteiro de 5 min e Fichas)](02-KIT-VALIDACAO-THAYNARA-ROTEIRO-E-FICHAS.md) — Mapa de Suposições, Cartão de Teste pré-definido, roteiro palavra por palavra e Ficha de Evidências (`v1 → v2`).
4. [03 — Roteiro de Pitch (3 min) e Demonstração Ao Vivo](03-ROTEIRO-PITCH-E-DEMO-AO-VIVO.md) — fala cronometrada para os jurados e plano de demo (`/rotacao` + WhatsApp).
5. [04 — Divisão de Tasks para os 3 Programadores](04-DIVISAO-DE-TASKS-3-DEVS.md) — partilha por arquivos isolados (zero conflito de Git), checklists individuais e cronograma em 4 sprints.
6. [05 — Proposta do Pitch & Consolidação das Ideias](05-PROPOSTA-DO-PITCH-E-CONSOLIDACAO-DE-IDEIAS.md) — visão executiva de todos os pilares implementados (NASA, Rotação, Escoamento, Adaptação de Fala e Guardrails), estrutura dos 6 slides e Q&A dos jurados.
7. [06 — Estrutura do Pitch, Storytelling ("Seu José") e Modelo de Negócio](06-ESTRUTURA-DO-PITCH-STORYTELLING-SEU-JOSE.md) — abertura com storytelling (*preço do tomate + Seu José no Cerrado goiano*), Canvas estruturado (dor, problema, solução democratizada, como funciona e receita B2B contextual) e falas de 3 minutos.
8. [07 — Guia de Slides, Prints Passo a Passo e QR Code (Pitch Day)](07-GUIA-SLIDES-PRINTS-E-QRCODE-PITCH.md) — onde posicionar cada print e o QR Code do WhatsApp nos 6 slides, roteiro de 4 mensagens para prints perfeitos e rota ao vivo `/testar`.
9. [08 — Roteiro Secundário (Estilo VC) & Prompt para o Gamma](08-ROTEIRO-SECUNDARIO-E-PROMPT-GAMMA.md) — versão alternativa do roteiro de fala + prompt de 8 slides salvo para o Gamma.app (com revisão de pontos de atenção, sem alterar os roteiros anteriores).
10. [09 — Esquema de Funcionamento & Arquitetura Social/Técnica](esquema-funcionamento-personalagro.md) — fluxogramas Mermaid de ponta a ponta (WhatsApp, NASA, antiescassez, LGPD sem senha) e modelo de política pública/sustentabilidade separado do pitch de palco.

### Pasta Comparativa de Versões ([`versoes-pitch/`](versoes-pitch/))
- [`versoes-pitch/ideia-1-pitch.md`](versoes-pitch/ideia-1-pitch.md) — **Ideia 1 de Pitch** (roteiro principal consolidado: Tomate + Seu José + motor matemático vs. ChatGPT + NASA/Embrapa/Mercado).
- [`versoes-pitch/skynet-1-pitch.md`](versoes-pitch/skynet-1-pitch.md) — **Skynet 1** (roteiro alternativo #1 com foco em rotação).
- [`versoes-pitch/skynet-2-pitch.md`](versoes-pitch/skynet-2-pitch.md) — **Skynet 2** (roteiro alternativo #2 com comparativo "A Balança" + alertas técnicos).
- [`versoes-pitch/slide-1-gamma.md`](versoes-pitch/slide-1-gamma.md) — **Slide 1** (prompt Gamma #1 alinhado à Skynet 1).
- [`versoes-pitch/slide-2-gamma.md`](versoes-pitch/slide-2-gamma.md) — **Slide 2** (prompt Gamma #2 alinhado à Skynet 2 + comparativo com Slide 1).
- [`versoes-pitch/pitch-ideia-3.3.3.md`](versoes-pitch/pitch-ideia-3.3.3.md) — **Pitch Ideia 3.3.3** (versão definitiva no framework VC 5 atos + Bot de Lucro + Tabela "A Balança" por resultados + Prompt Gamma adaptado 100% ao código real).
- [`versoes-pitch/pitch-ideia-4-social-nasa.md`](versoes-pitch/pitch-ideia-4-social-nasa.md) — **Pitch v4 — Foco Social & Política Pública (NASA Space Apps)** (roteiro 3 min sem "bot de lucro", Cumpadre Digital, combate à escassez/efeito manada, foto real do Seu José, conectivos de palco, política pública Goiás/Federal, expansão Nordeste e novo prompt do Gamma).
- [`versoes-pitch/pitch-ideia-5-social-enxuto.md`](versoes-pitch/pitch-ideia-5-social-enxuto.md) — **Pitch v5 — Enxuto, Social & Antiescassez (3 Minutos Reais)** (versão final enxuta: já abre direto na história do Seu José, Slide 5 menos técnico focado em fome/abastecimento, política pública sem jargão e fechamento direto `"sem cobrar R$ 1 do Seu José"` + Prompt Gamma v5).

## Atalhos Relacionados no Repositório

- **QR Codes & Prints prontos (`assets/`):** [`assets/qr-whatsapp-pitch-exemplo.png`](assets/qr-whatsapp-pitch-exemplo.png) · [`assets/prints/`](assets/prints/)
- **Página Ao Vivo do QR Code (WhatsApp):** `GET /testar` (`http://localhost:3000/testar`)

- **Recursos, Sites, APIs, CSVs e JSONs:** [`recursos-e-dados-nasa/README.md`](../../../recursos-e-dados-nasa/README.md)
- **Simulador Web:** [`src/public/rotacao.html`](../../../src/public/rotacao.html) (`GET /rotacao`)
- **Motor de Rotação NASA:** [`src/services/rotation.js`](../../../src/services/rotation.js)
