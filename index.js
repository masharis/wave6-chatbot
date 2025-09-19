import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import multer from "multer";

dotenv.config();

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const upload = multer();

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

function extractText(resp) {
  try {
    const text = resp?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
      resp?.candidates?.[0]?.content?.parts?.[0]?.text ??
      resp?.response?.candidates?.[0]?.content?.text;

    return text ?? JSON.stringify(resp, null, 2);
  } catch (error) {
    console.log("Error extracting text from response", error);
    return JSON.stringify(resp, null, 2);
  }
}

app.post('/generate-text', async (req, res) => {
  try {
    console.log(req);
    const { prompt } = req.body;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const text = extractText(response);
    res.json({ text });
  } catch (error) {
    console.error('Error generating text:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

)

app.post('/generate-image', upload.single('image'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const imageBase64 = req.file.buffer.toString('base64');
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      image: imageBase64,
    });

    response.json({ result: extractText(response) });

  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
  try {

    const { prompt } = req.body;
    const documentBase64 = req.file.buffer.toString('base64');
    const resp = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt || 'Ringhkas dokument berikut' },
        { inlineData: { mimeType: req.file.mimetype, data: documentBase64 } }
      ],
      document: documentBase64,
    });
    const text = extractText(resp);
    res.json({ text });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
  try {
    const { prompt } = req.body;
    const audioBase64 = req.file.buffer.toString('base64');

    const resp = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { text: prompt || 'Transkrip Audio berikut' },
        { inlineData: { mimeType: req.file.mimetype, data: audioBase64 } }
      ]
    });
    const text = extractText(resp);
    res.json({ text });

  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }

});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages)) throw new Error('Messages must be an array');

    const contents = messages.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }));

    const resp = await ai.models.generateContent({
      model: GEMINI_MODEL,
      messages,
    });

    const text = extractText(resp);
    res.json({ text });

  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});