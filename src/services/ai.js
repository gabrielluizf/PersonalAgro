import fs from 'fs';
import Groq from 'groq-sdk';
import * as googleTTS from 'google-tts-api';
import dotenv from 'dotenv';
import { searchMercadoLivre } from './shopping.js';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAgroResponse(messageHistory, userPlan) {
    try {
        const systemPrompt = `Você é o Personal Agro, um agrônomo experiente e direto ao ponto que atende via WhatsApp.
REGRAS INQUEBRÁVEIS:
1. MEMÓRIA: Leia o histórico da conversa. Não repita perguntas que o usuário já respondeu.
2. SEJA RESOLUTIVO: Se o usuário relatou uma praga (ex: lagarta do cartucho) e você já sabe a cultura e onde ela está atacando, PARE DE PERGUNTAR e dê a SOLUÇÃO. 
3. INDIQUE PRODUTOS: Como agrônomo, cite os princípios ativos ou nomes comerciais de defensivos (químicos ou biológicos) regulamentados no Brasil que resolvem o problema. Explique rapidamente o porquê está acontecendo.
4. CONCISÃO E ESPELHAMENTO: Responda em no MÁXIMO 3 parágrafos curtos. Fale a língua do produtor (seja rústico se ele for, seja técnico se ele for).
5. CONTEXTO: Você é especialista no bioma do Cerrado e nas pragas da região.

REGRAS DE PRODUTOS E LINKS:
- Segurança primeiro: Só recomende produtos aprovados pelo MAPA/ANVISA e seguros para agricultura familiar.
- NUNCA invente links. Sempre que for sugerir um produto, chame a ferramenta 'buscar_produto_real' com o princípio ativo ou nome comercial.
- Ao receber o resultado da ferramenta, inclua o link real, o preço e o título do produto de forma natural na sua resposta.
Exemplo: 'Para essa lagarta, o Baculovirus é tiro e queda e não mata as abelhas. Achei esse aqui no Mercado Livre: [Nome do Produto] por R$ [Preço]. Dá uma olhada no link: [Link]'`;

        const tools = [
            {
                type: 'function',
                function: {
                    name: 'buscar_produto_real',
                    description: 'Busca produtos agrícolas (químicos, biológicos, insumos) no Mercado Livre para retornar links e preços reais.',
                    parameters: {
                        type: 'object',
                        properties: {
                            query: {
                                type: 'string',
                                description: 'O termo de busca do produto (ex: Baculovirus, Espinosade, Metomil).'
                            }
                        },
                        required: ['query']
                    }
                }
            }
        ];

        let messages = [
            { role: 'system', content: systemPrompt },
            ...messageHistory
        ];

        const response = await groq.chat.completions.create({
            messages: messages,
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            tools: tools,
            tool_choice: 'auto'
        });

        const responseMessage = response.choices[0]?.message;

        if (responseMessage?.tool_calls) {
            messages.push(responseMessage);

            for (const toolCall of responseMessage.tool_calls) {
                if (toolCall.function.name === 'buscar_produto_real') {
                    const args = JSON.parse(toolCall.function.arguments);
                    console.log(`Buscando no ML por: ${args.query}`);
                    const searchResults = await searchMercadoLivre(args.query);
                    
                    messages.push({
                        role: 'tool',
                        tool_call_id: toolCall.id,
                        name: toolCall.function.name,
                        content: JSON.stringify(searchResults)
                    });
                }
            }

            const finalResponse = await groq.chat.completions.create({
                messages: messages,
                model: 'llama-3.3-70b-versatile',
                temperature: 0.7
            });

            return finalResponse.choices[0]?.message?.content || "Desculpe, não consegui formular uma resposta agora.";
        }

        return responseMessage?.content || "Desculpe, não consegui formular uma resposta agora.";
    } catch (error) {
        console.error("Erro no generateAgroResponse:", error);
        return "🌾 Opa! Deu um problema técnico aqui na minha horta. Tente de novo em instantes.";
    }
}

export async function transcribeAudio(audioFilePath) {
    try {
        const transcription = await groq.audio.transcriptions.create({
            file: fs.createReadStream(audioFilePath),
            model: "whisper-large-v3",
            language: "pt",
        });

        return transcription.text;
    } catch (error) {
        console.error("Erro no transcribeAudio:", error);
        return "";
    }
}

export async function generateAudioResponse(text) {
    try {
        const results = await googleTTS.getAllAudioBase64(text, {
            lang: 'pt',
            slow: false,
            host: 'https://translate.google.com',
            timeout: 10000,
        });
        
        const tmpDir = fs.existsSync('.tmp') ? '.tmp' : '.';
        const filePath = `${tmpDir}/response_${Date.now()}.mp3`;
        
        const buffers = results.map(res => Buffer.from(res.base64, 'base64'));
        fs.writeFileSync(filePath, Buffer.concat(buffers));
        
        return filePath;
    } catch (error) {
        console.error("Erro no generateAudioResponse:", error);
        return null;
    }
}
