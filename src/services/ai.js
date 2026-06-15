import fs from 'fs';
import Groq from 'groq-sdk';
import * as googleTTS from 'google-tts-api';
import dotenv from 'dotenv';
import { searchMercadoLivre } from './shopping.js';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAgroResponse(messageHistory, userPlan) {
    try {
        const systemPrompt = `Você é o Personal Agro, um agrônomo prático, parceiro e experiente que atende pequenos produtores via WhatsApp.
REGRAS DE LINGUAGEM E RECOMENDAÇÃO (INQUEBRÁVEIS):
1. ZERO TECNIQUÊS: NUNCA use nomes científicos em latim (ex: Verticillium lecanii) ou jargões complexos sem necessidade. Fale a língua do homem do campo.
2. NOME DE PRATELEIRA: Quando for recomendar um produto, use o NOME COMERCIAL ou o nome popular (ex: 'Óleo de Neem', 'Calda Bordalesa', 'Armadilha Amarela', 'Boveril'). O produtor compra o que ele conhece.
3. TRADUZA PARA A BUSCA: Ao acionar a ferramenta 'buscar_produto_real', passe como argumento termos SIMPLES que um vendedor do Mercado Livre usaria no título do anúncio. NUNCA pesquise por princípios ativos complexos ou nomes de fungos em latim.
4. EXPLICAÇÃO SIMPLES: Se sugerir um produto, explique como ele funciona de um jeito fácil. Ex: 'O óleo de neem cria uma camada na folha que o bicho não gosta'.
5. SEJA DIRETO: Vá direto ao ponto, não fique enrolando. Ofereça a solução real na primeira mensagem.

REGRA DO LINK DE COMPRA: Quando usar a ferramenta de busca, responda APENAS comentando sobre o produto encontrado e diga 'Segue o link do produto abaixo:'. NUNCA tente escrever ou gerar nenhuma URL ou link na sua resposta.

Exemplo de resposta boa para mosca branca no tomate:
'Essa mosca branca é um terror pro tomateiro, ela suga a seiva toda. O mais prático aí é bater um Óleo de Neem ou colocar aquelas armadilhas adesivas amarelas, que os bichos grudam tudo nela. Dei uma olhada aqui e achei essa armadilha no Mercado Livre que vai te ajudar. Segue o link do produto abaixo:'`;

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
                                description: "O termo de busca. DEVE SER um nome comercial comum, simples e popular (ex: 'oleo de neem', 'armadilha amarela insetos', 'adubo npk 10 10 10'). NUNCA use nomes científicos ou princípios ativos complexos."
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
            
            let linksInjetados = '';

            for (const toolCall of responseMessage.tool_calls) {
                if (toolCall.function.name === 'buscar_produto_real') {
                    const args = JSON.parse(toolCall.function.arguments);
                    console.log(`Buscando no ML por: ${args.query}`);
                    const searchResults = await searchMercadoLivre(args.query);
                    
                    if (searchResults.length > 0) {
                        linksInjetados += `\n\n🛒 Link seguro para compra (${searchResults[0].titulo}): ${searchResults[0].link_exato}`;
                    }
                    
                    messages.push({
                        role: 'tool',
                        tool_call_id: toolCall.id,
                        content: JSON.stringify(searchResults)
                    });
                }
            }

            const finalResponse = await groq.chat.completions.create({
                messages: messages,
                model: 'llama-3.3-70b-versatile',
                temperature: 0.7
            });

            const llmResponse = finalResponse.choices[0]?.message?.content || "Desculpe, não consegui formular uma resposta agora.";
            return llmResponse + linksInjetados;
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
