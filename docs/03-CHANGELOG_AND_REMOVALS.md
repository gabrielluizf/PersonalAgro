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
