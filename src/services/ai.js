import fs from 'fs';
import Groq from 'groq-sdk';
import * as googleTTS from 'google-tts-api';
import dotenv from 'dotenv';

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

Exemplo de resposta boa para Lagarta do Cartucho no milho:
'Isso aí destrói a lavoura rápido. Como ela tá na parte de cima, no cartucho, o ideal é entrar com um controle biológico tipo o Baculovirus (que não mata os insetos bons) ou um químico com princípio ativo Espinosade ou Metomil, dependendo da infestação. Vai aplicar com bomba costal ou trator?'`;

        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                ...messageHistory
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
        });

        return completion.choices[0]?.message?.content || "Desculpe, não consegui formular uma resposta agora.";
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
