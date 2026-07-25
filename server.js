'use strict';

require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(express.json({ limit: '1mb' }));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const HF_API_TOKEN = process.env.HF_API_TOKEN || '';

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

app.use(express.static(path.join(__dirname)));

async function callGemini(message) {
  if (!genAI) throw new Error('Gemini API key not configured');
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const result = await model.generateContent(message);
  const response = await result.response;
  return response.text();
}

async function hfTranslate(text, modelId, srcLangToken, tgtLangToken) {
  if (!HF_API_TOKEN) throw new Error('Hugging Face API token not configured');
  const url = `https://api-inference.huggingface.co/models/${modelId}`;
  const headers = {
    Authorization: `Bearer ${HF_API_TOKEN}`,
    'Content-Type': 'application/json'
  };
  const payload = {
    inputs: `${srcLangToken || ''}${tgtLangToken || ''}${text}`.trim(),
    options: { wait_for_model: true }
  };
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HF translate error: ${res.status} ${errText}`);
  }
  const data = await res.json();
  const generated = Array.isArray(data) && data.length > 0 ? (data[0].generated_text || data[0].translation_text || '') : '';
  if (!generated) {
    if (typeof data === 'string') return data;
  }
  return generated || '';
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message, language } = req.body || {};
    if (!message || !language) {
      return res.status(400).json({ error: 'Missing message or language' });
    }

    if (['en', 'hi', 'fr', 'de'].includes(language)) {
      const reply = await callGemini(message);
      return res.json({ reply });
    }

    if (language === 'mr') {
      const marToEnModel = 'ai4bharat/IndicTrans2-Indian-Language-to-English-Translator';
      const englishText = await hfTranslate(message, marToEnModel, '', '');
      const englishReply = await callGemini(englishText);
      const enToIndicModel = 'ai4bharat/IndicTrans2-English-to-Indian-Language-Translator';
      const marathiReply = await hfTranslate(englishReply, enToIndicModel, '', '<mar>');
      return res.json({ reply: marathiReply || englishReply });
    }

    const reply = await callGemini(message);
    return res.json({ reply });
  } catch (err) {
    const msg = err && err.message ? err.message : 'Unknown server error';
    return res.status(500).json({ error: msg });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});



