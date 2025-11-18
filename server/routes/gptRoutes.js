// server/routes/gptRoutes.js
const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai');

// Initialize OpenAI with API key from .env
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

router.post('/', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
    });

    const message = response.choices[0]?.message?.content || 'No response from model.';
    res.json({ reply: message });
  } catch (error) {
    console.error('❌ GPT error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to generate response from GPT.' });
  }
});

module.exports = router;
