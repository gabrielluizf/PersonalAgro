# Esquema de Funcionamento — PersonalAgro ("Zé Agro")

> **Para que serve este documento:**
> Este é o **mapa de bastidores e arquitetura** para a equipe dominar 100% de **como tudo funciona** (tecnologia, antiescassez, segurança, política pública e sustentabilidade) sem poluir a fala emocional de 3 minutos do pitch ([`versoes-pitch/pitch-ideia-5-social-enxuto.md`](versoes-pitch/pitch-ideia-5-social-enxuto.md)).

---

## 1. Esquema Ponta a Ponta — Como a Solução Trabalha

```mermaid
flowchart TD
    U["Seu José no WhatsApp<br/>Áudio ou texto · Sem app e sem senha"] --> W["Camada WhatsApp & LGPD<br/>whatsapp.js · Sessão criptografada<br/>Comando: apagar meus dados"]
    W --> C["Coleta Climática e de Solo<br/>NASA POWER · NASA GIBS · Open-Meteo 14d"]
    W --> E["Base Agronômica & Regional<br/>Embrapa · 6 Polos de Goiás"]
    W --> P["Pulso Regional Anônimo<br/>communitySignals.js · Zero dados pessoais"]

    C --> M["Motor de Decisão e Antiescassez<br/>rotation.js"]
    E --> M
    P -->|"Culturas em alta na cidade"| M

    M -->|"Quebra ciclo de pragas"| R1["Rotação de Culturas"]
    M -->|"foraSaturacaoTop1 (+5 pts)<br/>+ alerta_saturacao_frete"| R2["Trava Anti-Manada & Escassez"]
    M -->|"CEASA · CONAB · PAA · PNAE"| R3["Escoamento Seguro"]

    R1 --> OUT["Resposta em Áudio + Texto Simples<br/>Linguagem de Cumpadre Digital"]
    R2 --> OUT
    R3 --> OUT
    OUT --> U
```

### Explicação Simples de Cada Bloco (Caso a Banca Pergunte)

1. **Entrada Sem Barreiras (`whatsapp.js`):**
   - O produtor manda áudio ou mensagem normal no WhatsApp (usado por **96%** dos produtores — *ABMRA*).
   - **Sem formulário, sem senha e sem aplicativo:** evita excluir quem tem baixa leitura formal (`~23%` no campo — *IBGE 2017*). A segurança usa a criptografia/sessão do próprio WhatsApp e exclusão imediata via **`"apagar meus dados"`** ([`whatsapp.js`](../../../src/services/whatsapp.js#L250)).
2. **Cruzamento Científico em Tempo Real:**
   - Junta **umidade do solo e clima de satélite (`NASA POWER` e `NASA GIBS`)** + **previsão de chuva 14 dias (`Open-Meteo`)** + **regras agronômicas da `Embrapa`** e perfis de escoamento de **6 polos de Goiás**.
3. **Inteligência Antiescassez / Anti-Manada ([`communitySignals.js`](../../../src/services/communitySignals.js) + [`rotation.js`](../../../src/services/rotation.js)):**
   - **Problema evitado:** se todos os produtores da cidade plantarem a mesma cultura juntos, falta outro alimento na mesa (escassez), o preço despenca e falta caminhão e mão de obra na colheita.
   - **Como funciona no código real:** [`registrarSinalAnonimo`](../../../src/services/communitySignals.js#L75) conta só o volume anônimo por município (zero nome, zero telefone, zero JID). Na escolha do plano ([`calcularEscoamentoPlano`](../../../src/services/rotation.js#L633)), [`foraSaturacaoTop1`](../../../src/services/rotation.js#L641) dá **+5 pontos** para culturas fora da saturação e [`alerta_saturacao_frete`](../../../src/services/rotation.js#L664) orienta a fugir da mesma semana de embarque da safra dominante.
4. **Saída Humanizada (O "Cumpadre Digital"):**
   - Traduz cálculos técnicos em **áudio falado e texto curto e espaçado**, dizendo o que plantar, a janela de chuva e onde entregar (cooperativas, `CEASA-GO`, `CONAB`, `PAA/PNAE`).

---

## 2. Esquema de Impacto Social, Política Pública e Sustentabilidade Gratuita

```mermaid
flowchart LR
    GOV["Política Pública (B2G)<br/>Goiás: SEAPA-GO · EMATER-GO · PAA Goiás / Goiás Social<br/>Federal: PAA · PNAE (30%) · Min. Agricultura"] -->|"Convênios e integração<br/>de assistência técnica"| PA["PersonalAgro (Zé Agro)<br/>100% Neutro · NASA + Embrapa"]
    B2B["Ecossistema Parceiro (SaaS B2B/B2C)<br/>Cooperativas e empresas (mensal/anual)<br/>Descontos para produtores da plataforma"] -->|"Sustenta operação<br/>sem interferir na ciência"| PA
    PA -->|"Custo zero: R$ 0"| SJ["Seu José & Agricultura Familiar<br/>Mais comida no prato · Menos escassez"]
    PA -->|"Expansão futura"| NE["Nordeste & Áreas Secas<br/>Só 7,4% ATER geral / >90% familiar sem apoio"]
```

### Divisão Clara: O que Vai para o Palco vs. O que Fica na Manga (Q&A)

| Assunto | Como falar no **Pitch de 3 min (v5)** | Se o jurado aprofundar no **Q&A (20s)** |
| :--- | :--- | :--- |
| **Motor & Antiescassez** | *"Cruzamos clima e umidade do solo da NASA com dados da Embrapa, e distribuímos as recomendações na região para não todo mundo plantar a mesma coisa."* | Cita `NASA POWER`, `NASA GIBS`, `Open-Meteo 14d`, contadores anônimos por cidade em `communitySignals.js`, trava `foraSaturacaoTop1` e `alerta_saturacao_frete`. |
| **Segurança sem senha** | *"Não pedimos senha nem formulário porque barreira digital exclui quem alimenta o país; no WhatsApp tudo é criptografado e ele apaga os dados quando quiser."* | Cita sessão autenticada do WhatsApp, zero dado pessoal na telemetria regional (`sem nome/telefone/JID`) e comando LGPD `"apagar meus dados"`. |
| **Política Pública & Goiás** | *"Chega gratuito ao produtor somando agricultura familiar, abastecimento e segurança alimentar com Goiás (SEAPA, EMATER, PAA Goiás) e o Brasil (PAA e PNAE) — e pode ir pro Nordeste."* | Explica redução de custo por família atendida para o Estado escalar ATER onde faltam técnicos (`83,6%` Centro-Oeste; `7,4%` Nordeste — *IBGE 2017*), integrando oferta aos programas de compra pública (`PNAE 30%`). |
| **Como se sustenta grátis** | **Fala enxuta no palco:** *"Para sustentar tudo sem cobrar R$ 1 do Seu José."* | Explica convênios **B2G** + assinaturas **SaaS (mensal/anual)** de cooperativas/fornecedores com **descontos para usuários**, garantindo blindagem total das recomendações científicas. |
