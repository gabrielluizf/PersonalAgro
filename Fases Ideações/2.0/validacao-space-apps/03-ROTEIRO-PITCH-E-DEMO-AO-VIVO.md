# 03 — Roteiro de Pitch (3 min) e Demonstração Ao Vivo

Alinhado aos critérios de avaliação do **NASA Space Apps Challenge** (*Impact, Creativity, Validity, Relevance, Presentation*) e à estrutura de evidência prática das mentorias.

---

## 1. Estrutura Cronometrada do Pitch (3 Minutos)

### 0:00 – 0:35 · Gancho & Problema Real (Storytelling — Tomate, Seu José & "Plantar no Escuro")
> *"Você já reparou por que o preço do tomate, do feijão ou da mandioca dispara de repente no supermercado e na feira? Esse custo na sua mesa começa lá na roça do **Seu José**, pequeno produtor da agricultura familiar no Cerrado goiano. Ele não é exceção: segundo o IBGE, **83,6% dos agricultores familiares no Centro-Oeste** não têm assistência técnica regular — no Brasil, cerca de **80%** ficam sem apoio. Sem capital para contratar agrônomo, sem estação climática na terra e travado por painéis técnicos difíceis de ler, quem produz nossa comida está **plantando no escuro**."*

### 0:35 – 1:25 · A Solução (Satélites da NASA no Bolso + Mercado Regional)
> *"O **PersonalAgro (Zé Agro)** resolve isso **democratizando o acesso à informação no campo**: pegamos dados de satélites da **NASA**, ciência do solo da **Embrapa** e mercado da região e colocamos no bolso do produtor por **áudio ou texto no WhatsApp** — exatamente na língua que ele entende, apoiando a decisão onde o técnico não chega. Nosso motor cruza diariamente:*
> *1. **Observações da Terra da NASA**: umidade na zona de raiz (`GWETROOT`), precipitação e dias de calor extremo via **NASA POWER**, além de camadas **MODIS NDVI** e **SMAP** via **NASA GIBS**;*
> *2. **Previsão de 14 dias com evapotranspiração FAO**;*
> *3. **Perfil do solo local, características agronômicas da Embrapa e a prioridade do próprio produtor** — acessado tanto em 4 cliques na web (`/rotacao`) quanto por áudio e texto direto no WhatsApp, sempre com opção separada de visão técnica para agrônomos."*

> *Ver roteiro expandido com o Canvas completo, variações do storytelling e modelo de negócio em [06 — Estrutura do Pitch, Storytelling ("Seu José") e Modelo de Negócio](06-ESTRUTURA-DO-PITCH-STORYTELLING-SEU-JOSE.md).*

### 1:25 – 2:10 · Demonstração Rápida nos Slides (Passo a Passo por Prints)
> *(Passar pelo slide da jornada com os 3–4 prints em sequência — sem gastar tempo alternando janelas na apresentação):*
> *"Olha como isso acontece na prática, em 4 passos no WhatsApp:*
> *1. O produtor manda a dúvida do jeito dele — sem comando nem palavra difícil: 'Colhi soja em Rio Verde, compensa plantar de novo?'.*
> *2. Em segundos, o Zé Agro cruza os dados da **NASA** e da **Embrapa** e responde na língua dele: explica por que repetir soja ali agora dá prejuízo, mostra que a terra está com 47% de umidade na raiz e vem chuva boa, indica a sequência ideal (**Braquiária → Soja → Milho**) e já aponta **onde vender na região** — deixando a versão técnica como opcional se um agrônomo quiser ver.*
> *3. E se o produtor não quiser ler ou tiver dificuldade com texto? Ele manda um **áudio** falando normal — e o Zé Agro escuta e responde em **áudio também** (e pode calcular custo para a área dele e avisar a melhor janela de chuva).*
> *Tudo isso alimenta de forma anônima um mapa regional sem expor nenhum dado pessoal."*

### 2:10 – 2:40 · A Prova Real (Validação `v1 → v2`)
> *"Isso não nasceu do zero hoje: na primeira versão do PersonalAgro, cerca de **20 pessoas em Goiás** já testaram o bot no dia a dia — e validaram que o maior alívio era justamente ter acesso rápido a **informação confiável e gratuita** sem depender de consultoria cara. Ouvindo o uso delas, evoluímos aqui para a **v2**: tiramos comandos e termos difíceis, colocamos **áudio natural + resposta direta** e conectamos os dados de satélite da **NASA** com rotação de culturas, custo na terra dele e onde vender na região. Inclusive, deixamos o QR Code no fim para vocês testarem agora."*

### 2:40 – 3:00 · Monetização B2B Contextual & Fechamento
> *"Para o pequeno produtor o WhatsApp é gratuito. Nossa monetização é **B2B contextual**: empresas, revendas e cooperativas anunciam sementes e insumos e só são recomendadas quando o produtor entra exatamente no contexto de cotar ou precisar daquele produto na região — sem nunca interferir na decisão técnica determinística da NASA e da Embrapa. Hoje a IA, o motor NASA/GIBS e o WhatsApp já rodam ao vivo com dados reais de seis polos de Goiás."*

---

## 2. Roteiro da Demo no Slide + QR Code para Plateia

1. **No Pitch Principal (Prints no Slide — Zero Risco de Palco):**
   - **Slide da Demo em Passo a Passo:** mostrar lado a lado (1) **mensagem inicial** do produtor → (2) **resposta da IA** com dados NASA/Embrapa e escoamento local (`assets/prints/print-01-whatsapp-linguagem-natural.jpg`) → (3) **áudio do produtor → resposta em áudio da IA** (print novo tirado no celular após a correção `.ogg`) + opcional **modo profissional** (`assets/prints/print-02-whatsapp-modo-profissional-nasa.jpg`).
   - **Slide Final + Q&A (Teste ao Vivo pelo QR Code):** deixar **`assets/qr-whatsapp-pitch-exemplo.png`** (ou `http://localhost:3000/testar` no telão) para os jurados e o público apontarem a câmera e testarem o bot na hora nos próprios celulares enquanto vocês respondem às perguntas.
2. **Reserva Técnica (Só se um jurado pedir para ver o mapa web no Q&A):**
   - Abrir `http://localhost:3000/rotacao` (mapa satélite **NASA MODIS NDVI / SMAP** + ranking `#1 #2 #3`, funcionando também offline via `src/data/nasa_goias_baseline.json`).
