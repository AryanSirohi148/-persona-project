# Persona Chat — Scaler AI Mentors

A persona-based AI chatbot that lets you have real conversations with three Scaler/InterviewBit personalities — **Anshuman Singh**, **Kshitij Mishra**, and **Abhimanyu Saxena**. Each persona has a carefully crafted system prompt with few-shot examples, chain-of-thought reasoning, and personality constraints.

> **Live Demo**: [https://your-vercel-deployment.vercel.app](https://your-vercel-deployment.vercel.app)
> **Backend API**: [https://your-render-backend.onrender.com](https://your-render-backend.onrender.com)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML, CSS (Glassmorphism dark theme), JavaScript |
| Backend | Node.js + Express |
| AI Model | OpenRouter (Auto-routing to best free models) |
| Deployment | Vercel (Frontend) + Render (Backend) |

## Features

- 🎭 **Three distinct personas** — each with unique communication styles and pedagogical approaches.
- 💬 **Full conversation history** — context-aware multi-turn conversations powered by OpenRouter.
- ⚡ **Animated typing indicator** — visual feedback during API calls for a premium feel.
- 💡 **Suggestion chips** — quick-start questions tailored to each persona's expertise.
- 🔄 **Persona switching** — seamlessly switch between mentors; conversation resets on switch.
- 📱 **Fully responsive** — optimized for mobile and desktop with a sleek dark-mode UI.
- ⚠️ **Robust error handling** — user-friendly messages for rate limits and server availability.
- 🎨 **Per-persona theming** — UI accent colors and themes dynamically change based on the selected persona.

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- An OpenRouter API key — get one at [OpenRouter.ai](https://openrouter.ai/)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/PersonalisedChatbot.git
cd PersonalisedChatbot
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and add your OpenRouter API key:

```
OPENROUTER_API_KEY=your_actual_api_key_here
PORT=3000
```

Start the server:

```bash
node server.js
```

### 3. Set up the frontend

Since the frontend is built with vanilla HTML/JS, you can serve the `client` directory using a simple local server like Live Server in VS Code or `npx serve client`.

```bash
cd client
npx serve .
```

Remember to update the `BACKEND_URL` in `client/script.js` to point to your deployed backend when moving to production!

## Project Structure

```
PersonalisedChatbot/
├── client/                # Vanilla HTML/JS frontend
│   ├── index.html         # Main HTML file
│   ├── script.js          # Logic for chat, persona switching, and API calls
│   └── style.css          # Premium glassmorphism theme
├── server/                # Express backend
│   ├── server.js          # API server with OpenRouter SDK
│   ├── prompts.js         # Persona system prompts for the backend
│   ├── .env.example       # Environment variable template
│   └── package.json
├── prompts.md             # All three system prompts (annotated)
├── reflection.md          # Project reflection and learnings
├── README.md              # This file
└── .gitignore
```

## Environment Variables

| Variable | Location | Description |
|----------|----------|-------------|
| `OPENROUTER_API_KEY` | `server/.env` | Your OpenRouter API key |
| `PORT` | `server/.env` | Server port (default: 3000) |

## License

MIT
