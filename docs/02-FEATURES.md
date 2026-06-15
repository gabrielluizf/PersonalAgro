# Features Planejadas

- **Transcrição de áudio:** Utilização do Groq (Whisper) para transcrever mensagens de áudio dos agricultores. *(Status: Planejado)*
- **Leitura de Imagem:** Utilização do Gemini 1.5 Flash para análise de fotos de plantações/doenças. *(Status: Planejado)*
- **Uso de API de Clima:** Previsões e alertas climáticos para regiões específicas, como o Cerrado. *(Status: Planejado)*
- **Integração RAG:** Consultoria baseada em manuais e documentos da Embrapa. *(Status: Planejado)*
- **Integração de Compras - API Mercado Livre (Concluído):** Recomendação de produtos com busca em tempo real via Function Calling e Mercado Livre.
- **Arquitetura de Roteamento por Cultura (Concluído):** Implementação de um Agente Orquestrador que despacha a conversa para Subagentes Especialistas (ex: Banana de Itaguaru-GO) ou Clínico Geral, integrados com RAG local via web scraping para precisão técnica regionalizada.
- **Visão Computacional - Gemini 1.5 Flash (Concluído):** Integração com o modelo multimodal do Google para leitura e diagnóstico técnico de imagens enviadas pelo WhatsApp, com tradução do laudo fitopatológico para o linguajar caipira do agente.
- **Visão Computacional - Gemini 1.5 Flash (Concluído):** Integração com o modelo multimodal do Google para leitura e diagnóstico técnico de imagens enviadas pelo WhatsApp, com tradução do laudo fitopatológico para o linguajar caipira do agente.
- **RAG Lunar e Tool de Clima (Concluído):** Criação de base de conhecimento sobre fases da lua e integração com a API wttr.in para recomendações precisas de plantio casadas com a probabilidade de chuva local, garantindo zero alucinações de cidade.
- **Memória de Longo Prazo (Concluído):** Implementação de Anamnese Agronômica com atualização do Supabase via Function Calling, permitindo ao bot lembrar a cultura focada de cada usuário e humanizar a venda de upsell (anti-robótico).
- **Suporte a Variedades e Cultivares (Concluído):** Integração com dados específicos da Embrapa para Prata, Nanica, Maçã e da Terra. A IA interroga a variedade antes de dar dicas, ajustando tratos culturais e salvando o perfil no banco.
