# Skynet 2 — Pitch Alternativo (Foco em Tabela Comparativa + Casos de Uso)

> **Origem:** 2ª versão alternativa de roteiro enviada pela equipe. Mantida integralmente abaixo, seguida de **alertas críticos de aderência ao código real e ao desafio do NASA Space Apps**.

---

## Texto Integral Recebido (3 Minutos)

### `0:00 – 0:40` · O Gancho: A Dor Invisível
> "Você já se perguntou por que o preço do tomate ou do feijão dispara do nada no supermercado? A resposta está na roça do Seu José, um pequeno produtor no Cerrado goiano. O Seu José produz a comida que chega à sua mesa, mas ele faz isso no escuro. Segundo o IBGE, mais de 80% dos agricultores familiares no Brasil não têm assistência técnica. Sem dinheiro para agrônomos e sem tecnologia acessível, o Seu José não planta com base em dados, ele planta com base na sorte. E quando a sorte falha, o preço sobe para você e o prejuízo fica com ele."

### `0:40 – 1:20` · A Solução: O Agrônomo de Bolso
> "Para acabar com esse 'apagão' técnico, criamos o PersonalAgro (o Zé Agro). Nós pegamos a inteligência dos satélites da NASA, a ciência da Embrapa e o mercado regional e entregamos tudo via WhatsApp. Nossa proposta é Zero Curva de Aprendizado: o produtor não baixa app, não cria senha; ele apenas manda uma mensagem. O Zé Agro atua como um tradutor de alta tecnologia, transformando dados espaciais complexos em recomendações simples, em áudio ou texto, na língua que o produtor já domina."

### `1:20 – 2:10` · Demonstração e Diferenciais (A Balança)
> *(Passando os prints nos slides)* "Vejam a jornada: o cadastro é invisível. O produtor envia a localização e o sistema cria a cerca virtual da terra automaticamente. Ele manda um áudio: 'Vou jogar o adubo agora?'. O Zé Agro cruza o radar de chuva dos próximos 90 minutos com a saturação do solo e responde: 'Seu João, não aplique agora. Vem chuva forte em 2 horas e vai lavar seu adubo'.
>
> Aqui está o nosso diferencial: enquanto o ChatGPT sabe a teoria e outros apps exigem dashboards complexos, o PersonalAgro é o único que sabe que está chovendo na coordenada exata do Seu João e avisa ele por áudio para não perder dinheiro."

### `2:10 – 2:40` · Validação e Casos de Uso
> "Isso já foi validado na prática. Testamos a v1 com produtores em Goiás que confirmaram: a autonomia de não depender de consultoria cara é o maior valor. Com isso, a v2 foca em três pilares: Janela de Plantio, Manejo de Pulverização e Diagnóstico Visual por foto. O produto já roda ao vivo em seis polos de Goiás, provando que a ciência de ponta, quando democratizada, gera resultado imediato."

### `2:40 – 3:00` · Modelo B2B2C e Fechamento
> "Para o produtor, o serviço é gratuito. Nossa monetização é B2B Contextual: cooperativas, prefeituras e revendas pagam para anunciar insumos no momento exato da necessidade técnica do produtor, sem interferir na decisão científica da NASA. Estamos democratizando a inteligência do campo para quem alimenta o Brasil. Obrigado."

---

## Alertas Críticos antes de Usar a Skynet 2 no Palco

> ⚠️ **Atenção:** a **Skynet 2** tem ideias muito boas (como o comparativo visual **"A Balança"**), mas **inventa funcionalidades que NÃO existem no código** e **tira o foco do desafio principal (Rotação de Culturas)**. Se um jurado testar pelo QR Code ou olhar o código, vai pegar na hora.

1. **❌ NÃO existe "envia localização → cria cerca virtual" no bot:** `src/services/whatsapp.js` não trata pin de localização (`locationMessage`) nem gera polígono/cerca virtual automática. O que existe hoje é reconhecimento da cidade informada por áudio/texto (ou seleção nos 6 polos goianos em `/rotacao`).
2. **❌ NÃO existe "radar de chuva dos próximos 90 minutos / 2 horas":** o módulo real (`src/services/janela.js` + `weather.js`) calcula a janela de 7 dias (plantio, pulverização, colheita e irrigação) com previsão diária, e **não** radar meteorológico minuto a minuto nem *"coordenada exata de chuva agora"*.
3. **❌ Sumiu o tema oficial do desafio (Rotação de Culturas & Resiliência do Solo):** nos pilares da v2, a Skynet 2 listou *"Janela de Plantio, Pulverização e Foto"* e apagou **Rotação de Culturas, Saúde/Umidade do Solo (NASA POWER/SMAP/MODIS)** e **Escoamento Regional**, que são o coração do projeto no NASA Space Apps.
4. **❌ Troca de personagem no meio da fala:** começa com **Seu José** (`0:00`) e vira **Seu João** (`1:20`).
5. **⚠️ Cuidado com o título "O Agrônomo de Bolso" (Slide 3 / `0:40`):** pode gerar cobrança sobre responsabilidade técnica (CREA). Melhor usar **"Especialista no Bolso"** ou **"Orientação Agronômica no Bolso"**.
6. **⚠️ Cuidado com *"prefeituras pagam"*** no `2:40` sem explicar licitação/PAA — para 3 minutos, manter só **cooperativas e revendas agro** é muito mais direto e realista para B2B contextual.

**Resumo:** mantenha da Skynet 2 apenas o quadro comparativo **"A Balança"** (*ChatGPT vs. Apps Agro vs. PersonalAgro*) e o slogan **"Zero Curva de Aprendizado"** — mas usando os exemplos reais do bot (**Rotação de Culturas + NASA POWER/GIBS + Janela de Manejo 7d/14d + Foto + Mercado**).
