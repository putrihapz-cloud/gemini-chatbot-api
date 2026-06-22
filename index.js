import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY belum diset di .env");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) {
            return res.status(400).json({ error: 'Messages must be an array' });
        }
        
        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.4,
                topP: 0.8,
                systemInstruction: "Anda adalah CatCare AI, asisten virtual yang khusus membantu pengguna mengenai perawatan kucing."
            }
        });

        const replyText = response.text(); 
        
        res.status(200).json({ result: replyText });

    } catch (e) {
        console.error("Gemini API Error:", e);
        res.status(500).json({ error: e.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));