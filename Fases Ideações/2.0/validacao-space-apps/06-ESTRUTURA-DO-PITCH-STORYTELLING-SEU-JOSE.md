# 06 — Estrutura do Pitch, Storytelling ("Seu José") e Modelo de Negócio

> **Foco do Pitch (NASA Space Apps Challenge Goiânia):** Democratização do acesso à informação agroclimática, saúde do solo e mercado regional para a **agricultura familiar e pequenos/médios produtores do Cerrado goiano**, direto no WhatsApp por áudio ou texto.

---

## 1. Storytelling de Abertura (Primeiros 30 Segundos)

Escolha **uma das 3 aberturas abaixo** conforme o ritmo da apresentação. A **Opção 1** é a mais forte para conectar jurados urbanos e técnicos nos primeiros 15 segundos.

### Opção 1 — Do Preço do Tomate na Feira ao Sítio do Seu José *(Recomendada)*
> *"Você já reparou por que, de uma hora para outra, o preço do tomate, do feijão ou da mandioca dispara no supermercado e na feira? Esse preço alto na sua mesa começa lá atrás, na roça — e tem nome e endereço.*
>
> *Esse é o **Seu José**, pequeno produtor da agricultura familiar aqui do Cerrado goiano. Ele acabou de colher no sítio dele, olha para a terra seca pelo calor e tem que decidir sozinho, no escuro: **'Eu planto a mesma coisa de novo ou troco de cultura para salvar minha terra?'***
>
> *O problema é que 80% das propriedades rurais no Brasil não têm agrônomo fixo — e em Goiás, mais de 60% dos produtores são da agricultura familiar. O Seu José não tem estação meteorológica nem laboratório de solo, mas tem uma coisa no bolso: o **WhatsApp**. E é exatamente ali que a gente democratiza os dados da NASA para ele."*

### Opção 2 — Direto na Dor do Seu José no Cerrado Goiano
> *"Seu José mora na zona rural aqui de Goiás, toca um sítio pequeno de agricultura familiar e depende da chuva e da água que o solo segurou para sustentar a família. Quando bate um veranico fora de hora depois da colheita, ele não tem estação climática nem agrônomo do lado para dizer se a terra ainda tem umidade na raiz ou se plantar de novo vai ser jogar semente e dinheiro fora.*
>
> *Por medo de plantar outra coisa e depois não ter para quem vender, ele repete o mesmo plantio até a terra compactar e perder produtividade — e quem paga essa conta também é você, no preço do tomate e do alimento todo mês."*

### Opção 3 — Contraste Satélite da NASA vs. Realidade da Roça *(Mais Curta · 20s)*
> *"A NASA já sabe quanta água tem guardada embaixo da terra no sítio do Seu José, lá em Itaguaru ou Uruana, aqui em Goiás. Só que essa informação fica trancada em mapas científicos e arquivos difíceis — enquanto o Seu José continua decidindo o futuro da safra no achismo, no papel e na conversa de vizinho. Nós destravamos essa distância com uma mensagem de áudio no WhatsApp."*

---

## 2. Estrutura Completa da Ideia (Canvas do Projeto)

### 👤 Quem sofre a dor *(O Usuário)*
* **Pequenos e médios produtores rurais (agricultura familiar)** do Cerrado goiano que não têm acesso fácil à tecnologia, não contam com assistência técnica contínua e dependem de áreas pequenas onde qualquer erro de safra compromete a renda da família.

### 💸 De quem é a dor *(Quem sente no bolso)*
1. **Do produtor familiar (dor direta):** Quando repete a mesma cultura sem orientação em solo seco/descoberto, perde semente no replantio, gasta adubo caro sem retorno e sofre com compactação, nematoides e pragas. Quando pensa em variar a lavoura, trava sem saber **quanto vai gastar** e **para quem vender**.
2. **Do consumidor urbano (dor invisível no dia a dia):** Quebra de safra e perda de produtividade no pequeno produtor pressionam o abastecimento local (CEASA-GO, feiras) e viram **alta no preço de alimentos básicos** como tomate, feijão e hortaliças.
3. **De cooperativas, prefeituras/Emater e agentes de crédito (dor institucional):** Um técnico de campo não consegue acompanhar centenas de propriedades toda semana, e bancos/cooperativas sofrem com baixa produtividade e risco de inadimplência no crédito rural (Pronaf).

### ❓ Qual é o problema
> *"Como um produtor comum vai saber se compensa plantar de novo ou trocar de cultura, se ele não tem acesso fácil a dados de água no solo, clima e mercado da região dele?"*

### 💡 Solução / Proposta de Valor
> **"Democratização do acesso à informação no campo: transformamos dados de satélite da NASA, saúde do solo (Embrapa) e mercado regional em uma resposta simples por áudio ou texto no WhatsApp — exatamente do jeito que o produtor entende."**

Em vez de entregar gráficos complexos ou exigir que o produtor saiba termos técnicos, o **PersonalAgro ("Zé Agro")** responde à pergunta real dele na hora:
* Compensa repetir ou trocar de planta agora?
* Qual sequência de rotação protege a água do solo e recupera a terra?
* Quanto isso custa para o tamanho da roça dele (em hectares ou alqueires) e para quem ele pode vender na região?

---

## 3. Como Vamos Resolver o Problema na Prática *(Fluxo em 3 Passos)*

1. **Entrada Sem Barreira (WhatsApp por Áudio, Texto ou Foto — ou Web em `/rotacao`):**
   * O Seu José não precisa baixar app novo, fazer login nem decorar comandos. Ele manda um áudio natural ou texto no WhatsApp, por exemplo: *"Colhi soja em Uruana, compensa plantar de novo?"* ou *"Minha terra tá cansada e seca em Itaguaru, o que aguenta?"*.
2. **Cruzamento Automático nos Bastidores (Motor Determinístico — Zero Chutômetro):**
   * O sistema identifica cidade, cultura anterior, tipo de terra e objetivo do produtor, e cruza em segundos:
     * **Observações da Terra da NASA (`NASA POWER` + `NASA GIBS`):** umidade do solo na zona da raiz (`GWETROOT` — *"caixa d'água do solo"*), umidade superficial (`GWETTOP`), chuva acumulada de 30 dias (`PRECTOTCORR`), calor extremo (`T2M_MAX`) e camadas visuais **MODIS NDVI** / **SMAP**;
     * **Previsão Agroclimática de 14 dias (Open-Meteo FAO `ET0`):** mostra se a chuva que vem nos próximos dias paga a evaporação do solo;
     * **Ciência Agronômica Local (Embrapa Cerrados):** escolhe rotações adaptadas ao Cerrado (ex.: *Braquiária → Soja → Milho*, *Crotalária → Mandioca → Feijão*, *Gergelim*, *Sorgo*) calculando economia de água, palhada formada e nitrogênio devolvido ao solo;
     * **Mercado e Escoamento Regional:** aponta onde vender perto daquela cidade (CEASA-GO, compras públicas **PAA / PNAE**, cooperativas, feiras e farinheiras) e confere a umidade superficial para o caminhão/frete não atolar na colheita.
3. **Resposta Humana + Acompanhamento Contínuo:**
   * O produtor recebe primeiro uma resposta curta, natural (e **falada em áudio** se ele mandou áudio), sem jargões difíceis.
   * Em uma segunda mensagem opcional e direta, o Zé Agro continua ao lado dele oferecendo: **quanto custa para a área dele** (hectares ou alqueires), **como cuidar passo a passo**, **aviso da melhor janela de chuva no WhatsApp** e, se um agrônomo quiser, a **forma profissional** com todos os índices técnicos e da NASA.

---

## 4. Como Vamos Vender / Ganhar Dinheiro *(Modelo B2B Enxuto para Pitch de 3 Min)*

Para o **pequeno produtor rural o uso no WhatsApp é 100% gratuito** — zero atrito para adotar. A receita vem do **B2B por Recomendação Contextual**:

### Como funciona na prática
* **Empresas, revendas agro, cooperativas e fabricantes de sementes/insumos** anunciam seus produtos na plataforma.
* Em vez de jogar propaganda aleatória, o produto ou vendedor parceiro só é recomendado **quando a conversa entra exatamente no contexto em que aquele produto resolve a necessidade do produtor**:
  * *Exemplo real:* O motor **NASA + Embrapa** recomendou *braquiária* para formar palhada ou identificou necessidade de correção de solo na região de **Uruana / Rio Verde**, e o produtor pergunta *"quanto custa pros meus hectares e onde eu encontro?"*. Nesse momento exato — e não antes — o Zé Agro recomenda a semente, bioinsumo ou fornecedor parceiro daquela microrregião.
* **Formas de cobrança B2B:** Mensalidade para estar na rede regional verificada + **custo por lead qualificado / indicação no contexto** (o anunciante só aparece para quem já está com a decisão de plantio pronta e na cidade atendida).
* **Complemento futuro (Pós-MVP):** Painel com o **Pulso Regional Anônimo** para cooperativas e distribuidores saberem quais insumos terão demanda na região sem expor nenhum dado pessoal do produtor.

### Blindagem para Pergunta de Jurado *(Neutralidade Técnica)*
> **"Quem pagar mais pode manipular a recomendação da IA?"**
> **Não.** A escolha agronômica de rotação e manejo é **100% determinística** (NASA POWER/GIBS + Embrapa + solo) e **nunca** muda por patrocínio. O anunciante B2B só entra **depois** da recomendação técnica fechada, no contexto de orçamento/compra do insumo certo na região do produtor.

---

## 5. Roteiro Cronometrado de 3 Minutos *(~400 palavras faladas · Ritmo Calmo)*

> **Regra de palco:** Num pitch de **3 minutos**, fale ~130 palavras por minuto e **não tente explicar tudo** — foque em *Dor (Seu José + Tomate) → Solução (Democratização via NASA + WhatsApp) → Demo rápida → Monetização B2B Contextual*.

| Bloco | Tempo | Texto-Guia para o Apresentador |
| :--- | :--- | :--- |
| **1. Storytelling (Tomate + Seu José)** | `0:00 – 0:30` | *"Você já reparou por que o tomate ou o feijão sobem de preço do nada no mercado? Esse custo começa na roça do Seu José, pequeno produtor da agricultura familiar no Cerrado goiano. Como 80% das propriedades no Brasil, ele não tem agrônomo fixo nem estação de clima — olha pra terra seca depois da colheita e decide no escuro se planta de novo ou troca de cultura."* |
| **2. Problema & Proposta de Valor** | `0:30 – 1:00` | *"Como um produtor comum vai decidir isso sem acesso fácil a dados de água no solo, clima e mercado da região? Nossa solução é **democratizar o acesso à informação**: colocamos dados de satélite da NASA, ciência da Embrapa e mercado regional numa resposta simples por **áudio ou texto no WhatsApp** — do jeito que o produtor entende."* |
| **3. Como Funciona + Demo Ao Vivo** | `1:00 – 1:55` | *"Na prática:"* (mostrar WhatsApp + `/rotacao`). *"Ele manda um áudio comum: 'Colhi soja em Rio Verde, compensa plantar de novo?'. Nosso motor determinístico cruza umidade da raiz (`GWETROOT`) e calor da **NASA POWER**, mapas **MODIS/SMAP**, previsão de 14 dias, solo Embrapa e compradores da região (CEASA-GO, PAA/PNAE e cooperativas). Em segundos ele sabe qual sequência plantar, quanto custa na terra dele e pra quem vender — com opção técnica separada se um agrônomo quiser ver."* |
| **4. Validação & Modelo B2B** | `1:55 – 2:40` | *"Na versão anterior do PersonalAgro, cerca de **20 pessoas em Goiás** já testaram e validaram que isso resolve uma dor real: acesso fácil a **informação confiável e gratuita** no WhatsApp. Com esse aprendizado, evoluímos aqui no evento conectando satélites da **NASA**, rotação, custo por área e escoamento em linguagem simples. E como monetizamos sem cobrar do pequeno produtor? Via **B2B contextual**: empresas e revendas anunciam insumos e só aparecem recomendadas quando o produtor pergunta ou cota aquele produto no contexto certo — sem nunca comprar a decisão técnica."* |
| **5. Fechamento** | `2:40 – 3:00` | *"Dados da NASA só mudam o campo quando viram decisão simples no bolso e na fala de quem planta. O PersonalAgro leva satélite, solo e mercado para a palma da mão do Seu José."* |

---

## 6. Dados Reais de Apoio para Blindar Q&A da Banca

* **Agricultura Familiar em Goiás (IBGE / Censos Agropecuários):** Cerca de **62% a 65% dos estabelecimentos agropecuários** do estado pertencem à agricultura familiar, ocupando menos de 15% da área agrícola — alta concentração humana em pequenas terras onde cada perda climática pesa dobrado.
* **Deserto de Assistência Técnica (IPEA / Censo Agro / Embrapa):** Cerca de **80% dos estabelecimentos rurais brasileiros** não recebem orientação técnica contínua; segundo a Embrapa, de ~5 milhões de produtores no país, apenas ~1 milhão conseguem contratar consultoria particular.
* **Clima e Solo no Cerrado Goiano (G1 Goiás / Globo Rural / Embrapa Cerrados):** Veranicos no início ou meio da safra causam replantio e quebra em lavouras sem palhada; nematoides e compactação agravam a perda quando não há rotação com plantas como braquiária ou crotalária.
* **Abastecimento Local (CEASA-GO e PNAE/PAA):** Cerca de **60% das hortaliças do Brasil passam pelas CEASAs** (`08-RESEARCH_PAINS.md`), e a legislação do **PNAE** exige no mínimo **30%** dos recursos federais da alimentação escolar destinados à compra direta da agricultura familiar — dando base real ao módulo de escoamento regional do projeto.
