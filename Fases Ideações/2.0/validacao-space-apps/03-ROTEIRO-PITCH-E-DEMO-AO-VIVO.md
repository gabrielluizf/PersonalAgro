# 03 — Roteiro de Pitch (3 min) e Demonstração Ao Vivo

Alinhado aos critérios de avaliação do **NASA Space Apps Challenge** (*Impact, Creativity, Validity, Relevance, Presentation*) e à estrutura de evidência prática das mentorias.

---

## 1. Estrutura Cronometrada do Pitch (3 Minutos)

### 0:00 – 0:35 · Gancho & Problema Real (Storytelling — Tomate & Seu José)
> *"Você já reparou por que o preço do tomate, do feijão ou da mandioca dispara de repente no supermercado e na feira? Esse custo na sua mesa começa lá na roça do Seu José, pequeno produtor da agricultura familiar no Cerrado goiano. Como 80% das propriedades no Brasil, ele não tem agrônomo fixo nem estação de clima — olha para a terra seca depois da colheita e decide no escuro se planta a mesma coisa de novo ou troca de cultura, sem acesso fácil a dados de água no solo, clima e mercado da região."*

### 0:35 – 1:25 · A Solução (Democratização da Informação) + Dados da NASA
> *"O **PersonalAgro (Zé Agro)** resolve isso **democratizando o acesso à informação no campo**: transformamos observações de satélite da NASA, ciência da Embrapa e mercado regional em uma resposta simples por **áudio ou texto no WhatsApp**, exatamente na língua que o produtor entende. Nosso motor cruza diariamente:*
> *1. **Observações da Terra da NASA**: umidade na zona de raiz (`GWETROOT`), precipitação e dias de calor extremo via **NASA POWER**, além de camadas **MODIS NDVI** e **SMAP** via **NASA GIBS**;*
> *2. **Previsão de 14 dias com evapotranspiração FAO**;*
> *3. **Perfil do solo local, características agronômicas da Embrapa e a prioridade do próprio produtor** — acessado tanto em 4 cliques na web (`/rotacao`) quanto por áudio e texto direto no WhatsApp, sempre com opção separada de visão técnica para agrônomos."*

> *Ver roteiro expandido com o Canvas completo, variações do storytelling e modelo de negócio em [06 — Estrutura do Pitch, Storytelling ("Seu José") e Modelo de Negócio](06-ESTRUTURA-DO-PITCH-STORYTELLING-SEU-JOSE.md).*

### 1:25 – 2:10 · Demonstração Rápida (1 Fluxo Completo)
> *(Mostrar a tela `/rotacao` ou o WhatsApp do Zé Agro em ação):*
> *"O produtor escolhe a cidade em Goiás, o último cultivo, o tipo de terra e sua prioridade — por exemplo, economizar água em Rio Verde após colher soja. Na hora, comparamos o risco de repetir a monocultura com um **Ranking Numerado (#1, #2, #3)** de rotação em 3 etapas, mostrando água conservada no solo, cobertura de palhada, saldo de nitrogênio e a janela exata para plantar.*
>
> *E fechamos a maior trava real do campo (15s de destaque): não adianta mandar o produtor plantar sorgo ou feijão para salvar o solo se ele não souber como escoar a safra. Por isso, nosso motor cruza a umidade superficial da NASA (`GWETTOP`) e o ciclo da planta com os canais reais de escoamento e liquidez de cada polo de Goiás — mostrando a rotação que recupera a terra, colhe fora do lamaçal e já tem comprador local. Tudo isso alimenta anonimamente um termômetro regional sem expor nenhum dado pessoal do produtor."*

### 2:10 – 2:40 · A Prova Real (Validação `v1 → v2`)
> *"Isso não nasceu do zero hoje: na primeira versão do PersonalAgro, cerca de **20 pessoas em Goiás** já testaram o bot no dia a dia — e validaram que o maior alívio era justamente ter acesso rápido a **informação confiável e gratuita** sem depender de consultoria cara. Ouvindo o uso delas, evoluímos aqui para a **v2**: tiramos comandos e termos difíceis, colocamos **áudio natural + resposta direta** e conectamos os dados de satélite da **NASA** com rotação de culturas, custo na terra dele e onde vender na região. Inclusive, deixamos o QR Code no fim para vocês testarem agora."*

### 2:40 – 3:00 · Monetização B2B Contextual & Fechamento
> *"Para o pequeno produtor o WhatsApp é gratuito. Nossa monetização é **B2B contextual**: empresas, revendas e cooperativas anunciam sementes e insumos e só são recomendadas quando o produtor entra exatamente no contexto de cotar ou precisar daquele produto na região — sem nunca interferir na decisão técnica determinística da NASA e da Embrapa. Hoje a IA, o motor NASA/GIBS e o WhatsApp já rodam ao vivo com dados reais de seis polos de Goiás."*

---

## 2. Roteiro da Demo Ao Vivo (Plano A + Plano B)

1. **Plano A (Ao Vivo no Navegador + WhatsApp):**
   - Abrir `http://localhost:3000/rotacao` no navegador (modo responsivo ou tela cheia).
   - Clicar em **Rio Verde** → **Soja** → **Terra Arenosa** → **💧 Economizar Água**.
   - Mostrar o alerta de risco de repetir Soja vs. **#1 Recomendado** + alternar a camada do mapa para **NASA Vegetação (MODIS NDVI)** ou **NASA Umidade do Solo (SMAP)**.
   - Clicar em **📲 Enviar Plano #1 no WhatsApp** ou abrir **`http://localhost:3000/testar`** (e o QR Code pronto em `assets/qr-whatsapp-pitch-exemplo.png`) para a banca e plateia testarem direto no WhatsApp durante o Pitch Day (ver também [07 — Guia de Slides, Prints e QR Code](07-GUIA-SLIDES-PRINTS-E-QRCODE-PITCH.md)).
2. **Plano B (Caso falte internet no palco):**
   - Como `src/data/nasa_goias_baseline.json` e `community_signals.json` ficam locais no servidor, `GET /rotacao`, `GET /api/rotacao/cidades` e `POST /api/rotacao/simular` continuam funcionando **100% offline** em milissegundos! Tenham 2 prints de backup das camadas do mapa GIBS caso o Wi-Fi caia.
