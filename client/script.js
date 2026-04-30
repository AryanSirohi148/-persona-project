/**
 * script.js — Scaler Persona Chatbot Frontend Logic
 * Handles persona switching, chat, suggestion chips, typing indicator, and error handling
 */

// ========================
// Configuration
// ========================
const BACKEND_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
  ? 'http://localhost:3000' 
  : 'https://your-render-backend.onrender.com'; // TODO: Replace with your actual Render URL

const PERSONAS = {
  anshuman: {
    name: 'Anshuman Singh',
    title: 'Co-founder, Scaler',
    initials: 'AS',
    color: '#8b5cf6',
    suggestions: [
      'How do I stand out without an IIT degree?',
      'Should I focus on DSA or building projects?',
      'What does it take to get into a FAANG company?',
    ],
  },
  abhimanyu: {
    name: 'Abhimanyu Saxena',
    title: 'Co-founder, InterviewBit',
    initials: 'AbS',
    color: '#6366f1',
    suggestions: [
      'Will AI replace software engineers?',
      'How do I validate a startup idea?',
      'What skills matter most in the next decade?',
    ],
  },
  kshitij: {
    name: 'Kshitij Mishra',
    title: 'Head of Instructors',
    initials: 'KM',
    color: '#ec4899',
    suggestions: [
      'How do I stay consistent with DSA?',
      'Should I learn C++ or Python for interviews?',
      'How long does it take to crack Google?',
    ],
  },
};

// ========================
// State
// ========================
let currentPersona = null;
let conversationHistory = []; // { role: 'user'|'assistant', content: string }[]
let isWaiting = false;

// ========================
// DOM References
// ========================
const welcomeScreen    = document.getElementById('welcomeScreen');
const messagesArea     = document.getElementById('messagesArea');
const messagesList     = document.getElementById('messagesList');
const typingIndicator  = document.getElementById('typingIndicator');
const typingAvatar     = document.getElementById('typingAvatar');
const suggestionsArea  = document.getElementById('suggestionsArea');
const chipsContainer   = document.getElementById('chipsContainer');
const inputArea        = document.getElementById('inputArea');
const messageInput     = document.getElementById('messageInput');
const sendBtn          = document.getElementById('sendBtn');
const errorBanner      = document.getElementById('errorBanner');
const errorMessage     = document.getElementById('errorMessage');
const errorClose       = document.getElementById('errorClose');
const activePersonaBadge = document.getElementById('activePersonaBadge');
const activePersonaName  = document.getElementById('activePersonaName');

// ========================
// Persona Switcher
// ========================
document.querySelectorAll('.persona-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const persona = tab.dataset.persona;
    if (persona === currentPersona) return;
    switchPersona(persona);
  });
});

function switchPersona(persona) {
  currentPersona = persona;
  conversationHistory = [];

  // Update active tab
  document.querySelectorAll('.persona-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.persona === persona);
    t.setAttribute('aria-selected', t.dataset.persona === persona ? 'true' : 'false');
  });

  // Update active badge
  const p = PERSONAS[persona];
  activePersonaName.textContent = p.name;
  activePersonaBadge.classList.add('active');

  // Update typing avatar
  typingAvatar.textContent = p.initials;
  typingAvatar.style.background = `linear-gradient(135deg, ${p.color}, ${adjustColor(p.color)})`;

  // Show UI sections
  welcomeScreen.style.display = 'none';
  messagesArea.style.display = 'flex';
  messagesArea.style.flexDirection = 'column';
  suggestionsArea.style.display = 'block';
  inputArea.style.display = 'block';
  hideError();

  // Clear chat & render suggestions
  messagesList.innerHTML = '';
  renderSuggestions(persona);

  // Add welcome message from persona
  const welcomeMessages = {
    anshuman: `Hey! Anshuman here. Ask me anything — career strategy, startups, how to differentiate yourself, or what it's really like to build at scale. What's on your mind?`,
    abhimanyu: `Hi there! Abhimanyu here. Whether it's navigating your career, understanding where technology is headed, or finding your North Star — I'm here to think through it with you. What would you like to explore?`,
    kshitij: `Hey! Kshitij here. DSA roadmaps, interview prep, staying consistent — I've been there, I've struggled, and I'm here to help you not make my mistakes. What are you working on right now?`,
  };
  addMessage('bot', welcomeMessages[persona]);
  messageInput.focus();
}

// ========================
// Suggestion Chips
// ========================
function renderSuggestions(persona) {
  chipsContainer.innerHTML = '';
  PERSONAS[persona].suggestions.forEach((q) => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.textContent = q;
    chip.addEventListener('click', () => {
      if (isWaiting) return;
      messageInput.value = q;
      // Hide chips after one is used
      suggestionsArea.style.display = 'none';
      sendMessage();
    });
    chipsContainer.appendChild(chip);
  });
}

// ========================
// Send Message
// ========================
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

messageInput.addEventListener('input', () => {
  // Auto-grow textarea
  messageInput.style.height = 'auto';
  messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
  // Enable/disable send button
  sendBtn.disabled = !messageInput.value.trim() || isWaiting;
});

sendBtn.addEventListener('click', sendMessage);

async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || !currentPersona || isWaiting) return;

  // Hide suggestions
  suggestionsArea.style.display = 'none';
  hideError();

  // Add user message to UI and history
  addMessage('user', text);
  conversationHistory.push({ role: 'user', content: text });

  // Clear input
  messageInput.value = '';
  messageInput.style.height = 'auto';
  sendBtn.disabled = true;

  // Show typing indicator
  setWaiting(true);

  try {
    const response = await fetch(`${BACKEND_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        persona: currentPersona,
        messages: conversationHistory,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong. Please try again.');
    }

    const reply = data.reply;
    conversationHistory.push({ role: 'assistant', content: reply });
    addMessage('bot', reply);

  } catch (err) {
    showError(err.message || 'Could not reach the AI. Please check your connection and try again.');
    // Remove the last user message from history since it failed
    conversationHistory.pop();
  } finally {
    setWaiting(false);
  }
}

// ========================
// UI Helpers
// ========================
function addMessage(role, content) {
  const p = currentPersona ? PERSONAS[currentPersona] : null;
  const div = document.createElement('div');
  div.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';

  if (role === 'bot') {
    avatar.textContent = p ? p.initials : 'AI';
    avatar.style.background = p
      ? `linear-gradient(135deg, ${p.color}, ${adjustColor(p.color)})`
      : 'linear-gradient(135deg, #8b5cf6, #6366f1)';
  } else {
    avatar.textContent = '👤';
  }

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.textContent = content;

  div.appendChild(avatar);
  div.appendChild(bubble);
  messagesList.appendChild(div);
  scrollToBottom();
}

function setWaiting(waiting) {
  isWaiting = waiting;
  typingIndicator.style.display = waiting ? 'flex' : 'none';
  sendBtn.disabled = waiting || !messageInput.value.trim();
  if (waiting) scrollToBottom();
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    messagesArea.scrollTop = messagesArea.scrollHeight;
  });
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorBanner.style.display = 'flex';
}

function hideError() {
  errorBanner.style.display = 'none';
}

errorClose.addEventListener('click', hideError);

// Small color adjustment for gradient endpoints
function adjustColor(hex) {
  // Darken the color slightly for the gradient end
  const map = {
    '#8b5cf6': '#6d28d9',
    '#6366f1': '#4338ca',
    '#ec4899': '#be185d',
  };
  return map[hex] || '#4338ca';
}
