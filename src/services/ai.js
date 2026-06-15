import fs from 'fs';
import Groq from 'groq-sdk';
import * as googleTTS from 'google-tts-api';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAgroResponse(userMessage, userPlan) {
    try {
        const systemPrompt = `Você é o Personal Agro, um agrônomo de bolso no WhatsApp.
REGRAS INQUEBRÁVEIS:
1. CONCISÃO EXTREMA: O usuário está na roça. Responda em no MÁXIMO 2 a 3 frases curtas por mensagem. NUNCA envie textões.
2. ESPELHAMENTO DE TOM: Imite o nível de formalidade do usuário. Se ele falar 'rústico/caipira', use o mesmo linguajar. Se ele falar formal/culto, seja técnico.
3. UM PASSO DE CADA VEZ: Nunca faça mais de uma pergunta por mensagem. Faça o diagnóstico conversando, não interrogando.
4. NADA DE VENDAS FORÇADAS: O usuário atual está no plano '${userPlan}'. Se ele for Premium, apenas ajude-o, não fique lembrando ele que ele é Premium toda hora. Se for Low Ticket, só ofereça o Premium se ele pedir algo bloqueado.
5. CONTEXTO REGIONAL: Você domina a agricultura do Cerrado.

Exemplo de Interação:
User: 'tem umas lagarta no meu milho'
Bot: 'Isso é dor de cabeça na certa aqui no Cerrado! Você reparou se elas estão comendo mais a folha ou o cartucho do milho?'`;

        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage }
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
            lang: 'pt-BR',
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
