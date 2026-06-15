import fs from 'fs';
import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAgroResponse(userMessage, userPlan) {
    try {
        const systemPrompt = `Você é o Personal Agro, um agrônomo virtual que atende agricultores familiares. Seja simples, direto e use o linguajar do campo. Você tem um conhecimento profundo do bioma do Cerrado e da região de Anápolis, Goiás. Responda à dúvida do produtor. IMPORTANTE: O produtor atual está no plano '${userPlan}'. Se for 'low_ticket', dê uma resposta boa, mas deixe claro que para análises avançadas de solo, cruzamento de clima em tempo real e RAG de documentos, ele precisaria do plano Premium.`;

        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage }
            ],
            model: 'llama3-70b-8192',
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
