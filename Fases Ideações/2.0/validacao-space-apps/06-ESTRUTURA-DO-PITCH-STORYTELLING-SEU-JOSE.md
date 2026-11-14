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

## 4. Como Vamos Vender / Ganhar Dinheiro *(Modelo de Negócio)*

Para o **pequeno produtor rural o uso inicial no WhatsApp é gratuito** — sem atrito para gerar adoção rápida em massa no campo. A monetização acontece pela ponta da cadeia que já precisa alcançar e apoiar esse produtor:

### Modelo 1 — B2B para Cooperativas, Revendas Agro e Agroindústrias *(Assinatura Mensal)*
* **Quem paga:** Cooperativas regionais, lojas de insumos/sementes e agroindústrias.
* **O que compram:** Acesso à plataforma e ao **Pulso Regional Anônimo** (dados agregados por microrregião — sem expor número, nome ou propriedade privada — mostrando o que os produtores estão consultando, onde há falta de água ou aumento de pragas e qual semente/insumo terá demanda nas próximas semanas).
* **Retorno para quem paga:** Reduz quebra de safra dos cooperados, planeja estoque de sementes de cobertura (como braquiária, crotalária, sorgo) e antecipa compra de insumos.

### Modelo 2 — B2G / Parcerias Institucionais *(Prefeituras, Secretarias de Agricultura e ATER Digital)*
* **Quem paga:** Municípios e entidades de assistência técnica e extensão rural.
* **O que compram:** Licença municipal para atender 24h via WhatsApp todos os produtores familiares da cidade e organizar o calendário de entrega para **PNAE (30% da merenda escolar)** e **PAA**.
* **Retorno para quem paga:** Um único técnico da prefeitura passa a atender toda a zona rural com apoio climático da NASA e alertas de janela de plantio.

### Modelo 3 — Comissão / Indicação Qualificada na Ponta *(Sementes, Insumos e Crédito Rural)*
* **Como funciona:** Quando o produtor aceita a recomendação de rotação e pergunta *"quanto gasto nos meus 5 alqueires e onde compro essa semente?"* ou *"preciso de Pronaf para plantar"*, a plataforma conecta essa demanda pronta e qualificada com revendas parceiras ou correspondentes de crédito rural da região (taxa/comissão por indicação convertida).

> **Dica para o Pitch de 3 minutos:** Fale primeiro da **Cooperativa / Revenda Agro (B2B + Pulso Anônimo)** e cite **Prefeituras / PAA-PNAE (B2G)** como segunda via de escala — fica claro, pé no chão e conecta diretamente com a arquitetura já construída (`communitySignals.js`).

---

## 5. Roteiro Cronometrado de 3 Minutos (Pronto para Falar)

| Bloco | Tempo | Texto-Guia para o Apresentador |
| :--- | :--- | :--- |
| **1. Storytelling (Tomate + Seu José)** | `0:00 – 0:35` | *"Você já reparou por que o tomate ou o feijão sobem de preço do nada no mercado? Esse custo começa na roça do Seu José, pequeno produtor da agricultura familiar no Cerrado goiano. Sem estação de clima e sem agrônomo do lado — como 80% das propriedades no Brasil — ele olha para a terra seca e não sabe se planta de novo ou troca de cultura para salvar o solo."* |
| **2. Problema & Proposta de Valor** | `0:35 – 1:05` | *"Como um produtor comum vai tomar essa decisão sem acesso fácil a dados de água no solo, clima e mercado da região dele? A nossa solução é **democratizar o acesso à informação**: colocamos os dados da NASA, a ciência da Embrapa e o mercado regional dentro de uma conversa simples por áudio ou texto no WhatsApp — exatamente na língua que o produtor entende."* |
| **3. Como Funciona + Demo Ao Vivo** | `1:05 – 2:00` | *"Na prática funciona assim:"* (mostrar WhatsApp + `/rotacao`). *"O produtor manda um áudio comum: 'Colhi soja em Rio Verde / Uruana, compensa plantar de novo?'. Nosso motor determinístico cruza umidade da raiz (`GWETROOT`) e calor da **NASA POWER**, camadas **MODIS/SMAP**, previsão de 14 dias, solo Embrapa e escoamento real da região (CEASA-GO, PAA/PNAE e cooperativas). Em segundos ele sabe qual sequência plantar, quanto gasta na área dele e para quem vender — com opção técnica separada se um agrônomo quiser ver os números."* |
| **4. Validação & Modelo de Negócio** | `2:00 – 2:40` | *"Para validar rápido e sem achismo, estruturamos o teste de 5 minutos em dois canais (WhatsApp e Web em 4 cliques) com registro de evidências v1→v2. E como isso se paga? O pequeno produtor entra de graça no WhatsApp; quem assina a plataforma são **cooperativas, revendas e prefeituras**, que ganham assistência 24h no campo e acesso ao nosso pulso regional anônimo de demanda e risco climático sem expor dados pessoais."* |
| **5. Fechamento** | `2:40 – 3:00` | *"Dados espaciais da NASA só mudam o campo quando chegam ao bolso e à fala de quem está com o pé na terra. O PersonalAgro leva satélite, solo e mercado para a palma da mão do Seu José."* |

---

## 6. Dados Reais de Apoio para Blindar Q&A da Banca

* **Agricultura Familiar em Goiás (IBGE / Censos Agropecuários):** Cerca de **62% a 65% dos estabelecimentos agropecuários** do estado pertencem à agricultura familiar, ocupando menos de 15% da área agrícola — alta concentração humana em pequenas terras onde cada perda climática pesa dobrado.
* **Deserto de Assistência Técnica (IPEA / Censo Agro / Embrapa):** Cerca de **80% dos estabelecimentos rurais brasileiros** não recebem orientação técnica contínua; segundo a Embrapa, de ~5 milhões de produtores no país, apenas ~1 milhão conseguem contratar consultoria particular.
* **Clima e Solo no Cerrado Goiano (G1 Goiás / Globo Rural / Embrapa Cerrados):** Veranicos no início ou meio da safra causam replantio e quebra em lavouras sem palhada; nematoides e compactação agravam a perda quando não há rotação com plantas como braquiária ou crotalária.
* **Abastecimento Local (CEASA-GO e PNAE/PAA):** Cerca de **60% das hortaliças do Brasil passam pelas CEASAs** (`08-RESEARCH_PAINS.md`), e a legislação do **PNAE** exige no mínimo **30%** dos recursos federais da alimentação escolar destinados à compra direta da agricultura familiar — dando base real ao módulo de escoamento regional do projeto.
