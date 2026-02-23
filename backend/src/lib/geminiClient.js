const { GoogleGenerativeAI } = require('@google/generative-ai');

// Simple singleton wrapper to reuse Gemini model across requests
let cachedModel = null;
let cachedKey = null;

/**
 * Get a Gemini Generative Model instance tied to the current GEMINI_API_KEY.
 * The model is lazily created and cached per API key to reduce latency on requests.
 * @param {string} systemPrompt - The system instruction to initialize the model with.
 * @returns {object|null} - The Gemini Generative Model object or null if API key is missing.
 */
function getGeminiModel(systemPrompt) {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key) {
    cachedModel = null;
    cachedKey = null;
    return null;
  }
  // If key changed or no model yet, recreate
  if (cachedKey !== key || !cachedModel) {
    const genAI = new GoogleGenerativeAI(key);
    cachedModel = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    });
    cachedKey = key;
  }
  return cachedModel;
}

module.exports = { getGeminiModel };
