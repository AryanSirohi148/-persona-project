require('dotenv').config();
const express = require('express');
const cors = require('cors');
const prompts = require('./prompts');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Validate API key at startup
if (!process.env.OPENROUTER_API_KEY) {
  console.error('ERROR: OPENROUTER_API_KEY is not set in your .env file.');
  console.error('Copy .env.example to .env and add your OpenRouter key.');
  process.exit(1);
}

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

    // OpenRouter uses the standard OpenAI format. 
    // We just prepend the system prompt to the messages array.
    const openRouterMessages = [
      { role: 'system', content: prompts[persona] },
      ...messages
    ];

    // Make the request to OpenRouter
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        // Optional: OpenRouter recommends these headers for rankings and analytics
        // 'HTTP-Referer': 'YOUR_SITE_URL',
        // 'X-Title': 'Scaler Persona Chatbot',
      },
      body: JSON.stringify({
        // You were using gemini-2.0-flash, so here is the OpenRouter equivalent.
        // You can easily change this to "anthropic/claude-3-haiku" or "openai/gpt-4o-mini"
        model: 'openrouter/free', 
        messages: openRouterMessages,
        max_tokens: 1024,
        temperature: 0.85,
        top_p: 0.95,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw { status: response.status, ...errorData };
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;

    res.json({ reply });
  } catch (error) {
    console.error('OpenRouter API Error:', error);

    // Handle standard HTTP error statuses returned by OpenRouter
    if (error.status === 429) {
      return res.status(429).json({ error: 'Rate limit reached. Please wait a moment and try again.' });
    }
    if (error.status === 400) {
      return res.status(400).json({ error: 'Invalid request sent to the AI. Please check your message format.' });
    }
    if (error.status === 401 || error.status === 403) {
      return res.status(403).json({ error: 'API key is invalid or does not have access. Check your OPENROUTER_API_KEY.' });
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














