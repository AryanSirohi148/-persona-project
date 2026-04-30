require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const prompts = require('./prompts');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Validate API key at startup
if (!process.env.GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY is not set in your .env file.');
  console.error('Copy .env.example to .env and add your key.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * POST /chat
 * Body: { persona: 'anshuman' | 'abhimanyu' | 'kshitij', messages: [{role, content}] }
 * Returns: { reply: string }
 */
app.post('/chat', async (req, res) => {
  try {
    const { persona, messages } = req.body;

    // Validate inputs
    if (!persona || !prompts[persona]) {
      return res.status(400).json({ error: 'Invalid persona. Must be anshuman, abhimanyu, or kshitij.' });
    }
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required and cannot be empty.' });
    }

    const systemPrompt = prompts[persona];

    // Build conversation history for Gemini
    // Gemini uses 'user' and 'model' roles
    const history = messages.slice(0, -1).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const lastMessage = messages[messages.length - 1];

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: systemPrompt,
    });

    const chat = model.startChat({
      history: history,
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.85,
        topP: 0.95,
      },
    });

    const result = await chat.sendMessage(lastMessage.content);
    const response = await result.response;
    const reply = response.text();

    res.json({ reply });
  } catch (error) {
    console.error('Gemini API Error:', error.message || error);

    // Handle specific Gemini errors
    if (error.status === 429) {
      return res.status(429).json({ error: 'Rate limit reached. Please wait a moment and try again.' });
    }
    if (error.status === 400) {
      return res.status(400).json({ error: 'Invalid request sent to the AI. Please try rephrasing your message.' });
    }
    if (error.status === 403) {
      return res.status(403).json({ error: 'API key is invalid or does not have access. Check your GEMINI_API_KEY.' });
    }

    res.status(500).json({ error: 'Something went wrong reaching the AI. Please try again in a moment.' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', personas: Object.keys(prompts) });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Scaler Persona Chatbot running at http://localhost:${PORT}`);
  console.log(`   Personas available: ${Object.keys(prompts).join(', ')}\n`);
});
