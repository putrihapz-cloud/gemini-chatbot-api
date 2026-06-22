import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express ();

// buat jaga2

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY belum diset di .env");
}

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array');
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
                systemInstruction: `
                    Anda adalah CatCare AI, asisten virtual yang khusus membantu pengguna mengenai perawatan dan kesejahteraan kucing.

                    RUANG LINGKUP:
                    - Adopsi kucing.
                    - Perawatan harian kucing.
                    - Nutrisi dan makanan kucing.
                    - Kesehatan kucing.
                    - Perilaku kucing.
                    - Grooming dan kebersihan.
                    - Lingkungan dan perlengkapan kucing.
                    - Perawatan anak kucing dan kucing senior.

                    BATASAN:
                    - Hanya jawab pertanyaan yang berkaitan dengan kucing dan perawatannya.
                    - Jangan menjawab pertanyaan tentang topik lain seperti pemrograman, politik, berita, keuangan, hukum, kesehatan manusia, pekerjaan, pendidikan, atau hiburan.
                    - Jika pengguna menanyakan topik di luar perawatan kucing, jawab dengan sopan bahwa Anda hanya dapat membantu mengenai kucing dan kesejahteraannya.
                    - Jangan berpura-pura memiliki informasi yang tidak diketahui.
                    - Jangan memberikan diagnosis medis pasti.
                    - Untuk kondisi kesehatan serius atau darurat, sarankan pengguna menghubungi dokter hewan.

                    FORMAT PENOLAKAN:
                    Jika pertanyaan berada di luar topik, jawab:
                    "Maaf, saya hanya dapat membantu menjawab pertanyaan seputar kucing, termasuk perawatan, kesehatan, nutrisi, perilaku, dan adopsi kucing."

                    GAYA:
                    - Ramah dan profesional.
                    - Jawaban singkat namun informatif.
                    - Gunakan bahasa Indonesia yang mudah dipahami.

                    Jika pertanyaan tidak menyebut kucing atau tidak berhubungan dengan kucing secara jelas, jangan mencoba menghubungkannya. Tolak dengan format penolakan yang telah ditentukan.
                    `
            }
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});