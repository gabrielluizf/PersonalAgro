# Registro de Alterações e Remoções

*Este arquivo registrará refatorações, bugs resolvidos e código limpo/removido para evitar a repetição de erros.*

## Setup Inicial
- Criação da estrutura base do projeto e sistema de memória de contexto.

## Refatoração de Inteligência (Groq e TTS)
- Refatoração do System Prompt: regras estritas para concisão extrema (máx 2-3 frases), espelhamento de tom, um passo por vez, e evitar vendas forçadas de Premium para clientes Low Ticket.
- Implementação de TTS via google-tts-api: Respostas baseadas em áudio agora retornam áudio em PTT (Voice Note) para uma experiência de usuário muito mais orgânica e camponesa.
- Bugfix na API de TTS: Código de idioma ajustado de `pt-BR` para `pt` para evitar erros na geração do áudio.

## Implementação de Memória de Curto Prazo e Ajuste de Prompt Resolutivo
- Adição de `userSessions` no `whatsapp.js` usando `Map()` para armazenar o histórico de mensagens por número.
- O histórico é repassado na chamada da IA (`generateAgroResponse`) para dar contexto da conversa.
- System Prompt alterado para focar em ser resolutivo: a IA agora sugere princípios ativos ou nomes comerciais de produtos, interrompendo o loop infinito de perguntas de diagnóstico caso já possua os dados.

## Assistente de Compras com Function Calling
- Adição do serviço `shopping.js` com a busca na API pública do Mercado Livre.
- Refatoração da IA (`ai.js`) utilizando Function Calling (Tool Use) para o Groq Llama 3.3. O modelo agora aciona a ferramenta `buscar_produto_real` automaticamente para evitar alucinação de links e retornar URLs e preços verídicos para o produtor.

## Refinamento Prático (Zero Tecniquês)
- Refatoração do System Prompt: A IA foi instruída rigidamente a abandonar o jargão científico em latim e utilizar nomes comerciais/populares de prateleira ("Óleo de Neem", "Calda Bordalesa").
- Ajuste na Tool de Compras: O LLM agora passa termos simplificados na busca (ex: "armadilha amarela insetos"), imitando como os vendedores anunciam no Mercado Livre, garantindo um índice de conversão muito maior.

## Correção de Alucinação de URLs
- `shopping.js`: Retorno mapeado de `link` para `link_exato` extraindo diretamente o `permalink` da API.
- `ai.js`: System Prompt fortificado com a 'REGRA DO LINK DE COMPRA' para obrigar o LLM a copiar o `link_exato` em vez de inventar a URL raiz do Mercado Livre.
- Revisão do array de mensagens no Tool Calling garantindo conformidade com a documentação do Llama (remoção do campo `name` na role `tool` para evitar bugs de parsing).

## Remoção de Responsabilidade do LLM (Anti-Alucinação de Link)
- A geração da URL final foi removida do LLM para eliminar erros 404. O LLM agora apenas prepara o terreno, e o código Node.js injeta a URL capturada do Mercado Livre diretamente no final da mensagem (`ai.js`).
- O script de autopush (`autopush.sh`) foi criado para permitir mensagens de commit dinâmicas, melhorando o versionamento.

## Visão Computacional e Blindagem de Mídia
- O download do buffer de mídia (`whatsapp.js`) foi blindado com um bloco try/catch e logs de tamanho para garantir que imagens não venham vazias, falhando com mais graciosidade caso a API do Baileys engasgue.
- O prompt do Gemini Vision (`ai.js`) foi refatorado de "diagnóstico técnico e preciso" para "descrição visual assistida e possibilidades", permitindo que o Gemini descreva melhor manchas, furos e cores em vez de se forçar a dar um laudo definitivo imediato (reduzindo "erros de análise").
- Os Agentes de Conversa agora conseguem ler o erro `[FALHA NA ANÁLISE VISUAL]` e pedir educadamente para o usuário descrever o problema no formato de texto.

## Hotfixes Críticos (Modelo, Prompt e Supabase Cache)
- Atualizada versão do modelo Gemini de `gemini-1.5-flash` para `gemini-2.5-flash` em `ai.js` resolvendo o erro 404 (modelo descontinuado).
- Ajuste no prompt de Anamnese: corrigida a instrução literal onde a IA mandava o produtor "falar de um jeito caipira". A IA agora assume a persona caipira e pede gentilmente a descrição sem ofender o usuário.
- Criação do script `scratch/reload_cache.sql` (`NOTIFY pgrst, reload_schema;`) para atualizar o schema cache do Supabase e resolver o erro PGRST205 (tabela não encontrada).

## Fase 6.5: Refatoração, Segurança e Performance
- **Anti-Spam (Lock)**: O `whatsapp.js` agora possui um `processingUsers = new Set()` bloqueando a leitura de novas mensagens caso a mensagem anterior daquele usuário ainda esteja na fila da IA. Evita flood e double-processing.
- **Otimização Baileys**: Implementado `syncFullHistory: false`, `generateHighQualityLinkPreviews: false` e `markOnlineOnConnect: false` no Socket config economizando uso de RAM do servidor Node.js.
- **Tratamento de Exceções**: Adicionados listeners de `uncaughtException` e `unhandledRejection` no index.js. `try/catch` global envolvendo os agentes da IA.
- **Segurança**: Diretiva de Prompt Injection anexada à lógica do Agente Orquestrador, Banana e Geral. Instruções explícitas forçam a IA a ignorar comandos de sistema, e não quebrar a persona em conversas hostis.
- **Deploy/Health Check**: Criação do servidor web `src/server.js` utilizando Express rodando na porta dinâmica do ambiente ou 3000, com a rota GET `/ping` respondendo HTTP 200 `pong`. Integrado no `index.js` para manter o PaaS (AWS/Render) rodando sem derrubar o bot.
- **Produção e Nuvem**: Criação do arquivo `ecosystem.config.cjs` para gerenciar a aplicação via PM2. 
- **Documentação de Deploy**: Criado o documento `docs/05-DEPLOY_AWS.md` contendo todo o fluxo operacional de deploy via terminal Linux e chaves EC2 para subir o Personal Agro no Free Tier da Amazon AWS.

## Fase 7: Arquitetura Multi-Cultura (Subagentes por Planta)
- **Registro de Agentes (`CROP_REGISTRY`)**: `ai.js` refatorado para arquitetura de fábrica de agentes. O orquestrador agora roteia entre 8 especialistas (BANANA, MILHO, FEIJAO, SOJA, CAFE, TOMATE, MANDIOCA, CITROS) + agente GERAL.
- **Novas Bases de Conhecimento Embrapa** em `docs/knowledge_base/`: milho_cerrado.md, feijao_goias.md, soja_cerrado.md, cafe_cerrado.md, tomate_goias.md, mandioca_goias.md, citros_goias.md — todas no padrão do dossiê da banana (clima/solo/cultivares/pragas/doenças/dicionário caipira).
- **Roteamento Rápido (Fast Path)**: regex compiladas uma vez no boot detectam a cultura citada explicitamente na mensagem e pulam a chamada de LLM do roteador — economia de ~1 requisição Groq por mensagem óbvia (latência e custo).
- **Cache de Knowledge Base**: as bases agora são lidas do disco UMA VEZ na inicialização (antes eram `readFileSync` a cada mensagem). Menos I/O e latência.
- **Fase da Lua em Tempo Real**: novo serviço `src/services/moon.js` calcula a fase lunar atual (algoritmo do ciclo sinódico validado contra datas de eclipses reais). O CONTEXTO DE HOJE (data + lua) é injetado no system prompt, permitindo que a IA cumpra a regra de combinar clima com lua (antes ela não sabia qual era a fase atual).
- **Cache TTL no Clima**: `weather.js` com cache de 10 minutos por cidade (protege contra rate limit do wttr.in em perguntas repetidas) e retorno enriquecido com máxima/mínima do dia.
- **Orquestrador com Viés**: se o usuário já tem cultura registrada no banco, mensagens ambíguas priorizam o especialista dela; resposta do roteador é validada contra o registro (anti-alucinação de rota).
- **Parsing Seguro de Tools**: argumentos das tool calls passam por `safeParseArgs` (JSON malformado não derruba mais a conversa); tool desconhecida retorna status vazio em vez de estourar erro.

## Fase 7.1: Hardening Operacional (24h rodando)
- **Anti-Bypass Premium**: fallback PGRST205 (tabela ausente) agora libera plano `low_ticket` em vez de `premium` — antes qualquer erro de schema dava acesso premium ilimitado a todos.
- **Reconexão com Backoff**: `whatsapp.js` reconecta com delay exponencial (3s→30s) após quedas, evita loop de crash; contador zerado ao reconectar com sucesso.
- **Áudio Corrigido**: mimetype da voice note ajustado de `audio/mp4` para `audio/mpeg` (o TTS gera MP3); áudio recebido tem try/catch próprio e arquivo temporário sempre removido (`safeUnlink`), com nome único por timestamp.
- **Teto de Memória**: Map de sessões limitado a 1000 usuários (descarta o mais antigo), evitando vazamento de memória em execução 24/7.
- **Entrada Centralizada**: `dotenv/config` importado no topo do `index.js`; processos saem com código 1 em exceções fatais para o PM2 reiniciar limpo.
- **Gitignore Endurecido**: `.tmp/`, `*.log`, `qrcode.png` e `store-*.json` bloqueados além de `.env` e `auth_info_baileys/`.

## Fase 8: Humanização + Plano VIP Mensal
- **Migração de Modelos Groq**: `llama-3.3-70b-versatile` foi descontinuado pela Groq (erro 404 model_not_found — causa real do "erro de nó com a internet"). Migrado para `openai/gpt-oss-120b` (agente principal) e `openai/gpt-oss-20b` (roteador). Whisper-large-v3 mantido. Continua 100% no free tier da Groq.
- **Retry Transitório**: `generateAgroResponse` tenta 1x novamente (2s) em erros de rede/429/5xx antes de responder erro ao usuário.
- **Número Real (anti-LID)**: WhatsApp passou a entregar JIDs internos `@lid`; `resolveSenderNumber()` usa `remoteJidAlt` para salvar o número de verdade no banco/sessões, respondendo sempre no endereço original da mensagem.
- **Estilo Humano (HUMAN_STYLE_RULE)**: prompts proíbem listas/formatação, frases de robô ("Espero ter ajudado"), limitam a 4-5 linhas, espelham o registro do produtor, pedem UMA pergunta de volta quando natural e proíbem repetir abertura entre mensagens seguidas. Inspirado em bots de agro com persona (RAImundo/Embrapa, AIrton/Grão Direto, Jão iAGRO).
- **Simulação Humana no Envio**: `sendHumanLike()` mostra "digitando..." proporcional ao tamanho da resposta e divide textos >400 chars em 2 mensagens num fim de frase — como uma pessoa digitando no zap.
- **Plano VIP Mensal (ciclo renovável)**: coluna `quota_reset_at` em `profiles` (migração `scratch/add_quota_cycle.sql`). Todo usuário ganha 20 consultas/mês com experiência VIP completa; renovado automaticamente a cada 30 dias.
- **Modo Econômico (degraded)**: cota estourou → bot CONTINUA respondendo em até 2-3 linhas, sem ferramentas (clima/compras/memória), análise de foto vira pitch VIP direto (zero custo de Gemini), resposta de áudio vira texto, e o convite pro Premium (R$ 84,99) entra variado em cada resposta.

## Fase 9: Persona Zé Agro + Proatividade + Memória de Longo Prazo
- **Persona nomeada (IDENTITY_RULE)**: o bot agora se chama ZÉ AGRO. Nunca se diz IA/bot/assistente virtual; se insistirem, desconversa com humor. Referências: RAImundo (Embrapa), AIrton (Grão Direto), Jão iAGRO — bots de agro com nome próprio engajam mais.
- **Memória de Longo Prazo**: coluna `notes` em `profiles` + tool `memorizar_nota`. O Zé Agro guarda fatos importantes (plantios, doenças em tratamento, datas) e as 10 anotações mais recentes entram no system prompt de cada conversa.
- **Cidade Persistente**: coluna `city` + tool `memorizar_cidade`. O Zé Agro salva a cidade sempre que o produtor cita, destravando clima sem repetir pergunta e o aviso diário.
- **Aviso Matinal Proativo (broadcast.js)**: cron às 06:00 (America/Sao_Paulo) via node-cron. Para cada usuário com opt-in e cidade registrada: clima atual + fase da lua + dica rotativa de manejo (template puro, zero custo de IA). Envios espaçados em 8s (anti-spam).
- **Comandos Fora da Cota**: `QUERO AVISO` / `PARAR AVISO` ativam/desativam o broadcast e funcionam mesmo com cota esgotada (coluna `proactive_optin`).
- **Extração Antecipada**: o unwrap de mensagens (ephemeral/viewOnce) subiu para antes da checagem de cota, permitindo os comandos administrativos.

## Fase 10: Expansão de Mercado (pesquisa de dores ago/2026)
Baseado em `docs/08-RESEARCH_PAINS.md` (IPEA: 80% das fazendas sem orientação técnica; Embrapa: 4 milhões de produtores sem acesso à informação).
- **Agente BOI (Pecuária de Corte e Leite)**: dossiê `gado_corte_leite.md` (raças, pastagens, mineralização, carrapato com rotação de princípio ativo, calendário sanitário, mastite, proteinado, GTA). Roteamento por keywords de pecuária; "variedade" = raça (Nelore, Girolando...). Gemini já analisa foto de animal sem mudança de código.
- **Assistente PRONAF**: dossiê `pronaf_credito.md` com linhas do Plano Safra 2026/27 (Microcrédito, Mulher, Jovem, Agroecologia 1%), checklist CAF/CAR/projeto técnico e honestidade de limites ("quem aprova é o banco").
- **Cotação CEASA (`market.js`)**: scraping tolerante da página oficial CEASA-PR (latin1, 5 praças), busca difusa por produto, cache 12h. **Tendência ↑↓%**: fechamento diário salvo em `data/precos_anteriores.json` (fora do git) e comparado no dia seguinte. Tool `consultar_preco_ceasa` com handler.
- **TRUST_RULE (anti-alucinação)**: citar fonte Embrapa/CEASA, admitir quando não sabe, NUNCA inventar dose de defensivo/vacina, off-label é crime, caso grave → Emater/técnico presencial.
- **Alertas severos no broadcast**: geada (mín ≤5°C em 2 dias), veranico (3 dias <30% de chuva), além do alerta de chuva de amanhã.
- **Dicas por perfil**: broadcast escolhe entre DICAS (lavoura) e DICAS_GADO conforme a cultura registrada do usuário.
- **Boas-vindas vitrine**: card de onboarding com todas as funções em negrito do WhatsApp (*renderiza no app*), cota grátis e pitch do VIP.
- **Correções**: parser da CEASA (embalagem minúscula quebrava o regex), `data/` fora do git.

## Fase 11: Operação, Dinheiro e Rotina (set/2026)
- **Caderno de campo (`field.js` + `opsStore.js`)**: parser PT-BR de registros (abastecimento, manutenção, aplicação, estoque, colheita, plantio, observação) com data; resumo de 7/30 dias com totais de litros/custos; `EXPORTAR CSV` envia planilha como documento no WhatsApp. Persistência local em `data/` (fora do git, incluída no backup diário).
- **Calculadora de safra (`finance.js`)**: receita, margem, margem %, custo/ha e ponto de equilíbrio só com números do produtor + `AVISO_FINANCEIRO` educativo (sem recomendação financeira, sem promessa de crédito). Relação de troca e comparador de custo por hectare (usa só dose informada — nunca inventa dose).
- **Contas a pagar/receber**: criar/listar/baixar com vencimento, situação (vencida/vence hoje/a vencer) e digest no aviso matinal.
- **Lembretes opt-in (`reminders.js` + `datas.js`)**: linguagem natural ("amanhã 6h", "sexta 9h", "dia 10", ISO), recorrência diária/semanal; avisos saem SÓ no digest da manhã (sem spam). Parser coberto por testes com data fixa.
- **Confiança calibrada**: `CONFIANCA_RULE` (alta/média/baixa + pedido do dado faltante), `FALAR COM TECNICO` gera resumo pronto pra Emater/veterinário e salva nota.
- **Melhor janela (`janela.js`)**: pulverizar/plantar/colher/irrigar com a previsão de 7 dias existente, regras conservadoras, sem inventar vento/umidade.
- **Privacidade self-service**: `APAGAR MEUS DADOS` apaga perfil Supabase + caderno/lembretes/contas locais + sessão, mesmo fora da cota.
- **Resiliência Supabase**: `subscription.js` com quota local de emergência (`data/quota_fallback.json`) quando o banco está inacessível — mesma regra 20+30, nunca VIP. Testado com o banco fora do ar.
- **Áudio limpo**: resposta de voz agora usa o texto sem marcadores internos (`[PRODUCT_IMAGE:...]`).

## Fase 12: Rotação de IA grátis + dieta de tokens (set/2026)
- **Camada de provedores (`provedores.js`)**: Groq → Gemini → Cerebras em failover automático, tudo OpenAI-compatible com tool calling. 429/5xx/timeout/quota → próximo provedor com cooldown (auth/modelo com cooldown longo + log alto). Cerebras sem chave é pulada sozinha.
- **Achado crítico**: gpt-oss raciocina antes de responder — `max_tokens` baixo trunca no meio do raciocínio (resposta vazia). Correção: `reasoning_effort: 'low'` no Groq para router/format/leve (economia medida: 298 → 15 tokens de raciocínio) e tetos com folga (router 100, leve 300, format 500, main 800).
- **Fast-path de saudação**: "oi/bom dia/valeu" e cia. respondidos na hora, 0 tokens de IA (antes: roteador + agente cheio com KB).
- **Dieta do degradado**: prompt mínimo sem KB/lua (12.047 → 716 chars, -94% medido) + modelo leve.
- **2ª chamada (pós-tools) no 20b**: formatação usa cota separada, dobrando a folga do 120b.
- **Lua condicional**: rota PRONAF não carrega `luas_plantio.md` (~350 tokens).
- **Ledger de uso (`data/ai_uso.json`, fora do git)**: tokens reais de cada resposta + comando admin `/custos` (hoje + 7 dias + tetos grátis).
- **Correção**: retry do `generateAgroResponse` preservava tudo menos `memory` — agora passa `memory` junto.

## Fase 13: Persuasão honesta + blindagem anti-abuso (set/2026)
- **Persuasão sem dark patterns (`persuasao.js`)**: urgência real (cota existe), prova real (recap do que ELE usou — zero número inventado), frequência limitada. Nudges sutis faltando 5 e 2 consultas; mensagem de transição 1x/mês ao cair no básico; pitch rotativo a cada 3ª resposta degradada; VIP nunca recebe pitch.
- **Vendas no chat**: comando `QUERO VIP` (fora da cota) mostra preço + chave Pix (`PIX_CHAVE`); "paguei"/comprovante (texto ou foto, sem gastar IA) avisa o dono com `/vip número` pronto.
- **Pitch saiu do prompt**: `DEGRADED_RULE` não vende mais (código controla frequência — LLM não sabe contar).
- **Anti-abuso (`abuso.js`, pré-cota)**: grupos `@g.us` ignorados; rajada >6/min = strike (aviso → 2min → 15min, zera após 30min limpo); >5 mídias/10min = pausa; áudio >3min recusado; mesma msg 3x = pede reformulação. Dono isento.
- **MENU** anuncia `QUERO VIP`; resumo de uso entra até na mensagem de bloqueio.

## Fase 14: Venda fase 2 — Mercado Pago (set/2026)
- **`pagamentos.js`**: cria preferência Checkout Pro via API (`external_reference=vip_<numero>` pra conciliar), cache de 24h por número, ou usa `MP_PREFERENCE_LINK` manual (zero API). Sem token e sem link: retorna null e o bot cai no Pix manual.
- **`QUERO VIP` com link real**: Pix ou cartão no Mercado Pago + Pix direto como alternativa + instrução de comprovante.
- **`/pago <id>` (dono)**: consulta o status de verdade; se aprovado e com número vinculado, vira VIP sozinho e limpa a flag.
- **Comprovante via link MP**: colou link do mercadopago com flag ativa → avisa o dono.
- **Sem VPS/webhook**: link é gerado server-side só com o token; confirmação continua semi-manual (app MP ou `/pago`). Webhook automático fica pra fase 3 (Asaas/URL pública).

## Fase 15: Pix copia-e-cola automático + liberação sozinha (set/2026)
- **Pix via Payments API (`pagamentos.js`)**: `QUERO VIP` pede e-mail → gera Pix com QR base64 + copia-e-cola + ticket_url, expiração de 60min, `external_reference=vip_<numero>`.
- **Idempotência em 3 níveis**: `X-Idempotency-Key` por intent (retry nunca cobra 2x; e-mail trocado = intent novo); poller com flags `vipAplicado`/`avisado` (nunca libera/avisa 2x); expiração vira `expirado` (novo código = nova cobrança).
- **CPF sob demanda**: se o MP exigir identificação, salva intent `aguardando_cpf` e pede só os 11 dígitos (menos atrito que pedir tudo de cara).
- **Poller 5min (`cobranca.js` + `index.js`)**: sem webhook (bot é local); aprovado → vira VIP no banco + avisa cliente e dono; falha no banco = tenta no próximo ciclo (nunca perde venda silenciosamente).
- **Envio sem quebrar código**: QR como imagem, copia-e-cola em mensagem única direta (nunca no `sendHumanLike`, que fatia texto); reuso de código válido avisa "nada cobrado a mais".




