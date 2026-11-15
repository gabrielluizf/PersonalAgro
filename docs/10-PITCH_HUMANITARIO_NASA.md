# Visão Humanitária & Pitch NASA — Personal Agro (Zé Agro)

> Este documento guarda o coração e os princípios do projeto para **todas** as decisões técnicas, de texto e de apresentação na banca.

---

## 1. Premissa Central do Projeto (Quem é o nosso ouvinte)

- **Missão principal:** combater a fome, proteger a subsistência humana, recuperar o solo vivo e ajudar áreas vulneráveis à seca a produzir alimento — **não** lucro, **não** foco comercial.
- **Lente da NASA e do julgador social:** a NASA não busca modelo de negócio ou lucro; ela quer saber **como usamos ciência espacial e tecnologia para resolver um problema humano e ambiental real**.
- **Consequência prática na fala e no código:**
  - Quando falamos de perda no campo, o ponto principal **não é "perder dinheiro"** — é a família do **Seu José** perder a subsistência, o solo cansar e **faltar comida (ou encarecer o básico)** na mesa de quem mora na cidade.
  - Pensar como proteção / combate à escassez e à degradação: cada orientação tem de defender o solo, a água, o agricultor familiar e o abastecimento.
  - Projeto **100% gratuito** para o pequeno produtor — zero cobrança, zero assinatura no atendimento.

---

## 2. Regras de Ouro da Narrativa (Pitch & Palco)

1. **Rosto humano real (`Seu José`):**
   - Mostrar a situação real dele no campo (foto e contexto humano).
   - Sempre amarrar o problema técnico e a solução **à dor do Seu José** ("sanar a dor do Seu José", "proteger o trabalho de sol a sol do Seu José").
2. **Conectivo depois de todo dado pesado:**
   - Sempre que jogar uma estatística seca/dura (ex.: `83,6% sem acompanhamento técnico`, `>70% acima de 45 anos`, `quase 1 em 4 declara não saber ler/escrever`, `7,4% no Nordeste`), **puxar a atenção da plateia de volta na hora** com um conectivo humano/interativo: *"Imagine que..."*, *"Olha que choque..."*, *"E se eu te contasse que..."*, *"Mas espera — já imaginou..."*.
3. **Provocação antecipada (Sem senha / sem formulário / sem app):**
   - A banca pode perguntar por que não tem login nem senha. Resposta: **para quem mal consegue preencher um formulário, login não é segurança — é exclusão.** A sessão do WhatsApp já é autenticada e criptografada, e basta mandar `"apagar meus dados"` para apagar o registro.
4. **Estrutura lógica do raciocínio:**
   `Seu José (dor humana)` → `Dados reais (IBGE)` → `Problema na mesa e no solo` → `Solução sem barreiras (WhatsApp + NASA + Embrapa)` → `Diferencial único (anti-efeito manada e combate à escassez)` → `Política pública (Goiás + PAA/PNAE + expansão Nordeste)` → `Fechamento humano + demonstração ao vivo (QR Code)`.

---

## 3. Os 3 Pilares Sociais e Técnicos do Diferencial

1. **Combate à exclusão digital e ao analfabetismo funcional:**
   - 96% dos produtores já usam WhatsApp. Entrada por áudio ou texto simples, sem senha e sem aplicativo novo. Quem conversa por áudio recebe áudio de volta.
2. **Combate ao efeito manada e à escassez de alimentos (`communitySignals.js` + `rotation.js`):**
   - *Provocação:* já imaginou 80% dos produtores usando uma IA comum que manda todo mundo plantar a mesma coisa na mesma semana? Um alimento despenca, outros **entram em escassez na mesa da população**, e falta caminhão e mão de obra na colheita.
   - *Solução no código:* leitura anônima das consultas da região para dar peso extra à diversificação, tirar o produtor da manada saturada, evitar apagão de frete e apontar escoamento real (cooperativas, CEASA, CONAB, PAA e PNAE).
3. **Expansão social e recuperação de áreas secas/improdutivas (Goiás → Nordeste + Brasil):**
   - Em Goiás: somar a políticas públicas como **SEAPA**, **EMATER** e **PAA Goiás / Goiás Social**.
   - Em escala federal: conectar a agricultura familiar ao **PAA** e ao **PNAE** (onde **30%** da merenda escolar deve vir da agricultura familiar por lei).
   - **Parte mais dolorida / maior impacto:** no **Nordeste**, apenas **7,4%** dos estabelecimentos têm assistência técnica e mais de **90%** da agricultura familiar está desassistida (IBGE 2017). Adaptar esse mesmo Cumpadre Digital para levar ciência espacial, manejo de água/solo e rotação resistente à seca a áreas secas e improdutivas combate diretamente a fome e a vulnerabilidade climática.

---

## 4. Roteiro de Fala Cronometrado (3:00 — Versão Humanitária)

> **Dica de palco:** respire 1 segundo antes de cada frase de transição em negrito — são os conectivos que devolvem a atenção da banca após cada dado.

### [0:00 – 0:40] Abertura, Seu José, Dados e Dor Humana (Slides 1 → 2)
*(Slide 1 → Slide 2, apontando para a foto real do Seu José)*
> "Prazer, somos o PersonalAgro. Este é o Seu José, agricultor familiar aqui do Cerrado goiano. Ele trabalha de sol a sol para colocar comida na sua mesa e na minha. Só que o Seu José luta contra um inimigo invisível: 83,6% das propriedades rurais do Centro-Oeste — e mais de 80% no Brasil — não têm nenhum acompanhamento técnico (IBGE). **Olha que choque:** no campo, mais de 70% têm acima de 45 anos e quase 1 em cada 4 declara não saber ler ou escrever. Quando o Seu José acorda sem saber se planta soja de novo ou o que vai chover nos próximos 14 dias, ele não perde só dinheiro — ele perde a subsistência da família, o solo cansa com pragas e o tomate ou o feijão chegam mais caros ou faltam na sua mesa. **E se eu te contasse que a gente consegue sanar essa dor do Seu José hoje mesmo, sem pedir nem uma senha ou formulário?**"

### [0:40 – 1:15] A Solução Sem Barreiras (Slide 3)
> "**Imagine que** quase 80% dessas famílias hoje estão no escuro — mas 96% dos produtores já usam WhatsApp todos os dias. Por isso, nós somos o PersonalAgro: um Cumpadre Digital que traduz ciência da NASA em áudio simples no WhatsApp para sanar a dor do Seu José. Sem baixar aplicativo, sem senha e sem formulário longo — porque para quem mal consegue preencher um cadastro, login não é segurança, é exclusão. No WhatsApp, a sessão já é autenticada e criptografada, a conversa é limpa e, se quiser sair, basta dizer 'apagar meus dados'. O produtor manda um áudio ou texto dizendo onde está e o que colheu. Na hora, cruzamos umidade do solo e chuva da NASA com dados agronômicos da Embrapa e respondemos em áudio fácil."

### [1:15 – 2:05] Proposta de Valor + Combate à Escassez (Slides 4 → 5)
*(Slide 4 — rápido e simples)*
> "Na prática, o Cumpadre Digital entrega três proteções para o Seu José: protege o solo vivo quebrando pragas com menos defensivo químico; conversa na língua dele; e aponta o caminho seguro da semente até a entrega."

*(Slide 5 — o diferencial matador)*
> "**Mas espera — já imaginou** 80% dos produtores usando uma IA comum que manda todo mundo plantar a mesma coisa? Se todo mundo na região plantar só feijão ou só milho na mesma semana, o preço daquele alimento desaba, outros alimentos entram em escassez no mercado, e falta caminhão, frete e mão de obra na colheita. Como nós combatemos isso no código? Nosso motor lê de forma anônima o que os produtores daquela região já estão consultando, dá pontuação extra de diversificação para tirar o Seu José da manada saturada, avisa quando evitar o apagão de frete e indica canais reais da região — como cooperativas, CEASA, CONAB e programas públicos de compra." *(Aponta para a tela real do WhatsApp).*

### [2:05 – 2:20] A Balança (Slide 6 — ultra direto)
> "Resumindo: uma IA comum exige tela, cobra texto técnico e empurra todo mundo para o mesmo risco. O PersonalAgro fala por áudio no WhatsApp, lê satélite NASA + solo local e protege o abastecimento da região."

### [2:20 – 2:45] Política Pública, Expansão Nordeste & Sustentabilidade (Slide 7)
> "Já validamos e refinamos o sistema em 6 polos de Goiás com dados reais da NASA e previsão de chuva. E para quem realmente estamos resolvendo esse problema? Para a sociedade e para quem alimenta o país. Nossa proposta é chegar 100% gratuita ao pequeno produtor, somando em Goiás a políticas como SEAPA, EMATER e o PAA Goiás / Goiás Social, e no Brasil ao PAA e ao PNAE — onde por lei 30% da merenda escolar deve vir da agricultura familiar. **E digo mais — queremos chegar onde mais dói:** no Nordeste, apenas 7,4% dos estabelecimentos têm assistência técnica e mais de 90% da agricultura familiar está desassistida (IBGE 2017). Esse mesmo Cumpadre Digital pode ser adaptado para levar segurança alimentar e recuperação a áreas improdutivas e secas do Nordeste, mantido por convênios públicos e institucionais sem nunca cobrar R$ 1 do Seu José."

### [2:45 – 3:00] Fechamento & CTA Ao Vivo (Slide 8)
> "Quando protegemos o solo e a decisão do Seu José, protegemos a água, a biodiversidade e o prato de comida na cidade. Ciência espacial não precisa morar só em laboratório — ela pode salvar a safra de quem alimenta o país. Aponte a câmera agora para o QR Code e converse você mesmo com o nosso Cumpadre Digital no WhatsApp. Muito obrigado!"
