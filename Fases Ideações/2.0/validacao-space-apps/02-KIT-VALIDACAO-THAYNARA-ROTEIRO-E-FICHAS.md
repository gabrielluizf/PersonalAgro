# 02 — Kit Completo de Validação (Método Thaynara Mábille)

Use este roteiro exatamente como está abaixo para validar o Simulador de Rotação (`/rotacao`) e o Zé Agro no WhatsApp antes da entrega final.

---

## Ferramenta 1: Mapa de Suposições da Equipe

| Quadrante | Suposições Mapeadas | Decisão |
|---|---|---|
| **TESTE PRIMEIRO**<br>*(Muito importante + Pouca evidência)* | 1. Produtores/usuários entendem os dados da NASA traduzidos ("Caixa d'Água do Solo na Raiz %") e conseguem escolher a melhor rotação em menos de 2 minutos.<br>2. O ranking numerado (`#1`, `#2`, `#3`) evita dúvida sobre qual sequência plantar agora para economizar água e proteger o solo. | **Foco dos testes de 5 minutos com 5 pessoas.** |
| **JÁ SABEMOS**<br>*(Muito importante + Muita evidência)* | 1. A NASA POWER API entrega dados diários reais (`GWETROOT`, `PRECTOTCORR`, `T2M_MAX`) para os polos de Goiás sem chave.<br>2. O WhatsApp já funciona no Zé Agro com áudio e texto. | Validado tecnicamente no repositório. |
| **PODE ESPERAR**<br>*(Menos crítico para a prova de 48h)* | 1. Login, cadastro de talhão e cobrança.<br>2. Integração futura com mercados e freteiros. | Fica fora do MVP de 48h. |

---

## Ferramenta 2: Cartão de Teste (Preenchido ANTES do Teste)

> **Regra:** Nunca defina o critério depois de ver o resultado!

- **ACREDITAMOS QUE:** Um usuário escolhe uma estratégia de rotação resiliente (em vez de repetir a monocultura) mais rápido e com segurança quando vê o **Ranking Numerado (#1, #2, #3)** combinado com a **Caixa d'Água do Solo (NASA)** traduzida em linguagem simples.
- **PARA VERIFICAR, VAMOS:** Pedir para **5 pessoas de fora da equipe** executarem uma tarefa no celular/notebook usando `/rotacao` (ou o WhatsApp do Zé Agro), **sem explicar a tela antes**.
- **E MEDIR:**
  1. Quantas pessoas escolhem uma rotação adequada e explicam o motivo corretamente;
  2. Tempo total até concluir a escolha;
  3. Em qual parte da tela ou texto a pessoa travou.
- **ESTAREMOS CERTOS SE:** Pelo menos **4 de 5 pessoas** concluírem a escolha correta em **menos de 2 minutos**, sem ajuda da equipe.

---

## Ferramenta 3: Roteiro do Teste de 5 Minutos (Passo a Passo)

> **Papéis:** Uma pessoa da equipe conduz falando o roteiro; outra pessoa cronometra e anota na Ficha de Evidências sem interferir.

1. **Abertura (30s):**
   *"Estamos testando o protótipo, não você. Não existe resposta certa ou errada, pode falar o que achar confuso."*
2. **Contexto (30s):**
   *"Imagine que você tem uma lavoura em Rio Verde (GO). Você acabou de colher soja em uma terra já meio cansada ou arenosa, fez muito calor nas últimas semanas, e você quer economizar água na próxima safra sem perder o solo."*
3. **Tarefa (3 min) — SEM AJUDAR:**
   *"Olhando esta tela (`/rotacao`), escolha qual plano de rotação você adotaria nos próximos ciclos e me diga em voz alta por que você escolheu ele."*
   - **Se a pessoa travar:** NÃO explique a tela! Pergunte apenas: *"O que você esperava que aparecesse ou acontecesse aqui?"*
4. **Fechamento (1 min) — Perguntas de Passado e Fato:**
   - ✅ **PERGUNTE:** *"Quando você ou alguém da sua família precisa decidir o que plantar depois da colheita, como faz isso hoje?"*
   - ✅ **PERGUNTE:** *"Quando foi a última vez que o tempo seco ou praga atrapalhou a safra depois da colheita? O que aconteceu?"*
   - ✅ **PERGUNTE:** *"O que faltaria aqui para você confiar nisso antes de comprar a semente?"*
   - ❌ **NUNCA PERGUNTE:** *"Você gostou da ideia?"*, *"Você usaria isso?"*, *"Você pagaria por isso?"* (geram respostas educadas, não evidência).

---

## Ferramenta 4: Ficha de Evidências (Imprimir / Preencher nos Testes)

**Versão Testada:** `[ ] v1`  `[ ] v2`  
**Resultado:** `___ de 5` concluíram sem ajuda | **Meta:** `4 de 5` em `< 2:00`  
**Decisão após v1:** `[ ] manter`  `[ ] ajustar texto/layout`  `[ ] mudar fluxo`

| # | Perfil de quem testou (Mentor / Dev / Agrônomo / Estudante) | Concluiu? (Sim/Não) | Tempo (mm:ss) | Onde travou ou hesitou? | Frase marcante literal da pessoa |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

### Registro da Evolução (`v1` → `v2`) para o Pitch
- **O que travou na v1:** *(Ex.: "2 pessoas não entenderam o termo 'Palhada' ou demoraram para achar o botão da prioridade")*
- **Ajuste rápido aplicado na v2:** *(Ex.: "Trocamos o rótulo para 'Cobertura Morta (Palhada)' e destacamos o card #1 Recomendado no topo")*
- **Resultado na v2:** `___ de 5` acertaram em menos de `___` minutos.
