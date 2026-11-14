# 07 — Guia de Slides, Prints Passo a Passo e QR Code para o Pitch Day

Este guia organiza exatamente **quais prints mostrar nos slides**, **como bater novos prints passo a passo sem falhas** e **como usar o QR Code do WhatsApp do PersonalAgro** para jurados e plateia testarem o bot ao vivo durante o Pitch Day.

---

## 1. Arquivos Prontos no Repositório (`assets/`)

### QR Codes para os Slides (Alta Resolução `900×900 px`)
* **Com pergunta pronta *(Recomendado para Slide 4 e Slide Final)*:** [`assets/qr-whatsapp-pitch-exemplo.png`](assets/qr-whatsapp-pitch-exemplo.png)
  * Aponta para: `https://wa.me/556294148425?text=Oi%20Z%C3%A9%20Agro!%20Colhi%20soja%20em%20Rio%20Verde%2C%20compensa%20plantar%20de%20novo%3F`
  * *Por que usar este:* quem aponta a câmera já cai no WhatsApp com a pergunta escrita — basta apertar **Enviar** e em segundos vê a resposta com dados da NASA.
* **Chat livre / Áudio *(Opcional)*:** [`assets/qr-whatsapp-pitch-limpo.png`](assets/qr-whatsapp-pitch-limpo.png)
  * Aponta para: `https://wa.me/556294148425`
  * Abre a conversa vazia para quem preferir gravar áudio ou digitar outra cidade/cultura na hora.

### Página Ao Vivo para Projetar no Telão
* **Rota no servidor local:** `http://localhost:3000/testar` (acessível também pelo botão **"📲 Testar no WhatsApp (QR)"** no topo de `/rotacao`).
* Mostra o QR Code em tela cheia com contraste forte para projetor, o número ativo conectado no bot, 3 sugestões do que perguntar e um botão para alternar entre QR com pergunta pronta e chat livre.
* **Importante:** o QR Code abre `wa.me/556294148425` diretamente nos servidores do WhatsApp — portanto **qualquer celular na plateia consegue testar na internet**, desde que o bot (`node index.js`) esteja rodando no computador/servidor da equipe!

### Prints Reais já Separados e Limpos (`assets/prints/`)
* **Print 1 — Resposta natural no WhatsApp (padrão do produtor):** [`assets/prints/print-01-whatsapp-linguagem-natural.jpg`](assets/prints/print-01-whatsapp-linguagem-natural.jpg)
  * Mostra pergunta coloquial (*"Colhi soja em rio verde, compensa eu plantar denovo?"*) → leitura da NASA (`47%` de umidade, `105 mm` de chuva) → sequência `Braquiária → Soja → Milho`, compradores locais (`COMIGO` / `BR-060`) e o convite opcional *"Quer saber da forma profissional?"*.
* **Print 2 — Modo profissional opcional (técnico/agrônomo):** [`assets/prints/print-02-whatsapp-modo-profissional-nasa.jpg`](assets/prints/print-02-whatsapp-modo-profissional-nasa.jpg)
  * Mostra os índices completos (`Base NASA`, `93/100`, `+32% economia de água`, `18 t/ha de palhada`, `+45 kg/ha de nitrogênio`, `escoamento ~28 km`).
* **Print 3 — Mapa satélite no Simulador Web (`/rotacao`):** [`assets/prints/print-03-web-mapa-satelite-nasa.png`](assets/prints/print-03-web-mapa-satelite-nasa.png)
  * Mostra as camadas reais **NASA Vegetação (MODIS NDVI)** e **NASA Umidade do Solo (SMAP)** sobre os polos de Goiás.

---

## 2. Roteiro Rápido para Bater 4 Prints "Passo a Passo" no Celular (1 Minuto)

Se quiser colocar uma sequência contínua de **4 balões recentes** (já com o fluxo novo de custo, manejo, janela e memória corrigidos), mande exatamente estas **4 mensagens em sequência** no WhatsApp do bot antes de montar o slide:

1. **Passo 1 — Pergunta simples de lavoura:**
   > `Colhi soja em Rio Verde, compensa plantar de novo?`
   * *O que mostrar no print:* Diagnóstico natural + 2º balão perguntando *"quer saber o custo ou algo do tipo? ... como tratar desse plantio ... melhor janela ... ou forma profissional"*.
2. **Passo 2 — Quanto custa para o tamanho da roça:**
   > `Quero saber o custo para 5 hectares`
   * *O que mostrar no print:* Cálculo fechado em **R$ para 5 hectares** sem jargão difícil (prova de decisão financeira no bolso do pequeno produtor).
3. **Passo 3 — Como plantar e tratar:**
   > `Como funciona o plantio de braquiária?`
   * *O que mostrar no print:* Passo a passo prático de plantio/manejo direto ao ponto (sem repetir a resposta inicial da soja).
4. **Passo 4 — Acompanhamento de janela ou visão técnica:**
   > `Qual a melhor janela? Vai me avisando aí` *(ou `Quero ver da forma profissional`)*
   * *O que mostrar no print:* Lembrete ativo de clima às 6h no WhatsApp + números da NASA (`GWETROOT`, `palhada t/ha`, `N kg/ha`, escoamento).

---

## 3. Como Distribuir Prints e QR Code nos 6 Slides (Pitch de 3 Min)

| Slide | Visual Principal | Por que funciona para a Banca |
| :--- | :--- | :--- |
| **1. Storytelling (Tomate + Seu José + "No Escuro")** | Foto de tomate caro / solo seco no Cerrado + 2 números do IBGE (`83,6%` da agricultura familiar no Centro-Oeste sem assistência · `62,9%` dos estabelecimentos em GO) + frase **`"Plantando no escuro"`**. | Conecta a mesa do jurado com a escala real da dor no Cerrado em 35s. |
| **2. Os 3 Travamentos & Proposta de Valor** | Os 3 porquês da dor (*Sem capital p/ agrônomo · Sem estação/sensores — **67%** travam no custo segundo Embrapa/Sebrae/INPE · Barreira técnica/linguagem vs. **57,5%** já no WhatsApp*) + frase: **`Satélites da NASA + Embrapa + Mercado no bolso por áudio/texto`**. | Mostra por que outros apps falham e justifica o WhatsApp com dado oficial. |
| **3. Demo Passo a Passo (Prints de Texto + Áudio)** | **Sequência visual lado a lado (`1 → 2 → 3`):**<br>1. `print-01`: **Mensagem inicial** (*"Colhi soja em rio verde..."*) + **Resposta direta da IA** (NASA + rotação + onde vender + opção profissional);<br>2. **Print de Áudio *(bater limpo no celular)*:** **Áudio enviado pelo produtor → Resposta em áudio da IA**;<br>3. *(Opcional)* `print-02` (**Modo profissional**) ou `print-03` (**Mapa NASA**). | Zero risco de travar demo ao vivo no palco e prova na hora que funciona em **texto e áudio**. |
| **4. Fontes Reais & Validação (`v1 → v2`)** | Barra com as 4 fontes (**NASA Earth, Open-Meteo 14d, Embrapa Cerrados, Mercado Local**) + **~20 usuários reais em Goiás na v1 → v2 com NASA + Áudio/Texto natural**. | Responde de onde vêm os dados sem jargão e comprova que a solução foi validada no campo. |
| **5. Monetização B2B Contextual** | Fluxo em 3 ícones: `Produtor usa grátis → Motor NASA escolhe manejo → Empresa/Revenda aparece só na hora da cotação (sem comprar o diagnóstico)`. | Explica a receita em 15s e blinda a pergunta sobre viés comercial. |
| **6. Fechamento + Teste Agora (QR Code)** | **`qr-whatsapp-pitch-exemplo.png` grande à direita** + número `+55 (62) 9414-8425` + frase: *"Aponte a câmera e teste o Zé Agro no seu WhatsApp agora"*. | Durante o Q&A dos jurados, a banca e a plateia testam o bot nos próprios celulares enquanto vocês respondem! |

---

## 4. Checklist de 60 Segundos Antes de Subir no Palco (Pitch Day)

1. Verificar que `node index.js` está rodando e o log mostra **`✅ WhatsApp conectado com sucesso!`**.
2. Apontar a câmera de **1 celular diferente** para o QR Code em `/testar` (ou `qr-whatsapp-pitch-exemplo.png`) e enviar a mensagem para confirmar que responde em menos de 10 segundos.
3. Confirmar que o modo VIP/paywall segue desativado (`FREE` liberado) para ninguém da plateia bater em limite durante o evento.
4. Deixar duas abas abertas no navegador do notebook do palco:
   * Aba 1: `http://localhost:3000/rotacao` (mapa satélite NASA + ranking `#1 #2 #3`)
   * Aba 2: `http://localhost:3000/testar` (QR Code gigante pronto para o telão)

---

## 5. Como Mostrar as Fontes de Dados no Slide Sem Ficar Técnico

**Sim — vale muito colocar as fontes visíveis no slide (principalmente destacando a NASA como fonte principal), mas com linguagem humana para todo mundo entender e sem transformar a fala em aula técnica.**

### Regra de Ouro para o Slide (Visual vs. Fala)
* **O slide** mostra os **nomes oficiais** em um rodapé limpo ou em 4 caixinhas visuais (dá credibilidade imediata para jurados técnicos e da NASA).
* **A sua voz** fala apenas em **português simples** o que cada fonte faz pelo produtor (sem falar *API, JSON, GWETROOT, endpoint* na apresentação principal).

### Texto Pronto para Colar no Slide 2 ou no Rodapé do Slide 3 *(Fontes Reais)*
> **De onde vêm os dados do Zé Agro?** *(Sem achismo de IA)*
>
> * 🛰️ **NASA Earth (Fonte Principal — NASA POWER, MODIS e SMAP):** enxerga a água guardada na raiz, a chuva recente e o calor no campo.
> * 🌦️ **Previsão Climática 14 dias (Open-Meteo):** mostra se vai chover ou evaporar água nas próximas duas semanas.
> * 🌱 **Embrapa Cerrados:** orienta qual planta protege o solo do Cerrado, devolve nutrientes e corta pragas.
> * 🏪 **Mercado Regional (CEASA-GO, PAA/PNAE e Cooperativas):** mostra onde e para quem o pequeno produtor vende a safra perto da cidade dele.

### Fala Pronta de 10 Segundos *(Para Todo Mundo Entender)*
> *"A nossa inteligência artificial não chuta resposta: ela traduz **quatro fontes reais** para o produtor — primeiro os **satélites da NASA**, que mostram quanta água tem na terra e o calor da região; depois a **previsão de chuva** dos próximos 14 dias; a ciência da **Embrapa** para o solo do Cerrado; e os **compradores locais** de Goiás."*

*(Se um jurado técnico perguntar no Q&A "quais dados da NASA vocês consomem exatamente?", só aí você responde: **NASA POWER** (`GWETROOT`, `GWETTOP`, `PRECTOTCORR`, `T2M_MAX`, radiação) e tiles ao vivo do **NASA GIBS** com **MODIS NDVI** e **SMAP Soil Moisture**.)*
