# Registro de Alterações e Remoções

*Este arquivo registrará refatorações, bugs resolvidos e código limpo/removido para evitar a repetição de erros.*

## Setup Inicial
- Criação da estrutura base do projeto e sistema de memória de contexto.

## Refatoração de Inteligência (Groq e TTS)
- Refatoração do System Prompt: regras estritas para concisão extrema (máx 2-3 frases), espelhamento de tom, um passo por vez, e evitar vendas forçadas de Premium para clientes Low Ticket.
- Implementação de TTS via google-tts-api: Respostas baseadas em áudio agora retornam áudio em PTT (Voice Note) para uma experiência de usuário muito mais orgânica e camponesa.
- Bugfix na API de TTS: Código de idioma ajustado de `pt-BR` para `pt` para evitar erros na geração do áudio.
