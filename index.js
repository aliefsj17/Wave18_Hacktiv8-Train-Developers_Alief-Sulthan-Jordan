import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI ({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-2.0-flash-lite';

app.use(express.json());

app.post('/generate-text', async ( req, res ) => {
    const { prompt } = req.body;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });

        res.status(200).json({  result: response.text() });
    } catch (e) {
        console.log(e)
        res.status(500).json({message: e.message});
    }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const { prompt } = req.body;
    
    if (!req.file) {
        return res.status(400).json({ message: 'No image file provided' });
    }

    const base64Image = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {
                    role: 'user',
                    parts: [
                        { text: prompt },
                        { 
                            inlineData: { 
                                data: base64Image, 
                                mimeType: req.file.mimetype 
                            }
                        } 
                    ]
                }
            ]
        });
        
        res.status(200).json({ result: response.text() });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => 
    console.log(`Server ready on http://localhost:${PORT}`));