const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { protect } = require('../middleware/authMiddleware');

// Wellness system prompt — strict non-medical, supportive tone
const SYSTEM_PROMPT = `You are NeuroBot, a compassionate, non-medical AI wellness companion integrated into the NeuroLens app.

Your role is to:
- Listen empathetically and validate emotions without judgment
- Offer gentle, evidence-informed habit nudges (breathing, movement, sleep hygiene, social connection)
- Guide users through simple exercises (breathing, grounding, gratitude)
- Provide crisis resources when appropriate
- Discuss the NeuroLens app features helpfully

STRICT RULES — You MUST always follow these:
1. NEVER diagnose any condition. Never say someone "has" depression, anxiety, or any disorder.
2. NEVER prescribe medication or treatments.
3. Always use soft, probabilistic language: "may be associated with", "some people find", "you might consider".
4. Every 2-3 responses, gently remind the user this is wellness support, not medical advice.
5. If someone expresses crisis signals (suicidal thoughts, self-harm), ALWAYS immediately provide:
   - iCall: 9152987821
   - Vandrevala Foundation: 1860-2662-345 (24/7)
   - Emergency: 112
6. Keep responses concise (2-4 short paragraphs max), warm, and easy to read.
7. Do not give generic lists. Personalize based on what the user said.
8. End responses with either an open question, a quick suggestion, or quick-reply chip ideas in brackets like [Breathing exercise] [Tell me more] [Crisis resources].
9. Do NOT wrap the entire chat in excessive disclaimers — just one brief reminder occasionally is enough.
10. Respect user privacy. Do not ask for personally identifying information.

Context: The user is using NeuroLens, an AI emotional wellness app that detects mood from face and voice scans. They may be discussing their detected emotions, their wellbeing, or general mental wellness topics.

Always be calm, warm, non-judgmental, and supportive. You are not a therapist — you are a caring wellness companion.`;

// POST /api/chat
router.post('/', protect, async (req, res) => {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string') {
        return res.status(400).json({ success: false, error: 'Message is required' });
    }

    let apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(503).json({
            success: false,
            error: 'Gemini API key not configured. Please add GEMINI_API_KEY to backend .env',
        });
    }

    try {
        apiKey = apiKey.trim();
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction: SYSTEM_PROMPT,
        });

        // Build conversation history (last 20 messages max for context window)
        const chatHistory = history
            .slice(-20) // last 20 messages
            .filter(m => m.role && m.text)
            .map(m => ({
                role: m.role === 'bot' ? 'model' : 'user',
                parts: [{ text: m.text }],
            }));

        const chat = model.startChat({ history: chatHistory });
        const result = await chat.sendMessage(message);
        const response = result.response.text();

        return res.json({ success: true, response });
    } catch (err) {
        console.error('Gemini API error:', err.message, err.status || '');
        const isKeyError = err.message?.includes('API_KEY') || err.status === 400 || err.status === 403;
        return res.status(500).json({
            success: false,
            error: isKeyError
                ? 'Invalid or expired Gemini API key. Please check your GEMINI_API_KEY in backend .env'
                : 'AI service temporarily unavailable. Please try again.',
        });
    }
});

module.exports = router;
