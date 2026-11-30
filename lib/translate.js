"use strict";

const LANGUAGE_NAMES = Object.freeze({
  "en-IN": "English", "hi-IN": "Hindi", "ta-IN": "Tamil", "te-IN": "Telugu",
  "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "bn-IN": "Bengali",
  "gu-IN": "Gujarati", "pa-IN": "Punjabi"
});

function supportedLanguage(code) {
  return Object.hasOwn(LANGUAGE_NAMES, String(code || ""));
}

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_OPENROUTER_MODEL = "openrouter/free";

function parseTranslationJson(raw) {
  const cleaned = String(raw || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  let translation = "";
  try {
    const parsed = JSON.parse(cleaned);
    translation = String(parsed.translation || "").trim();
  } catch {
    translation = cleaned;
  }
  if (!translation) throw new Error("Translation provider returned an empty translation");
  return translation;
}

async function translateWithGemini({ prompt, apiKey, model, fetchImpl }) {
  const schema = {
    type: "object",
    properties: { translation: { type: "string" } },
    required: ["translation"],
    additionalProperties: false
  };
  const response = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, maxOutputTokens: 1024, responseMimeType: "application/json", responseJsonSchema: schema }
    }),
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || `Translation provider failed (${response.status})`);
  const raw = body.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("");
  if (!raw) throw new Error("Translation provider returned no text");
  return parseTranslationJson(raw);
}

async function translateWithOpenRouter({ prompt, apiKey, model, fetchImpl }) {
  const response = await fetchImpl("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://marketvoice.local",
      "X-Title": "MarketVoice AI"
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 1024,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Return strictly valid JSON matching {\"translation\": string}." },
        { role: "user", content: prompt }
      ]
    }),
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || `OpenRouter translation failed (${response.status})`);
  const raw = body.choices?.[0]?.message?.content;
  if (!raw) throw new Error("OpenRouter translation returned no text");
  return parseTranslationJson(raw);
}

async function translateText(input, options = {}) {
  const text = String(input.text || "").trim();
  const sourceLanguage = String(input.sourceLanguage || "");
  const targetLanguage = String(input.targetLanguage || "");
  if (!text || text.length > 2000) throw new Error("Translation text must contain 1 to 2000 characters");
  if (!supportedLanguage(sourceLanguage) || !supportedLanguage(targetLanguage)) throw new Error("Unsupported language selection");
  if (sourceLanguage === targetLanguage) return { translation: text, sourceLanguage, targetLanguage, source: "same-language" };

  const geminiKey = options.apiKey === undefined ? (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "") : options.apiKey;
  const openrouterKey = options.openrouterApiKey === undefined ? (process.env.OPENROUTER_API_KEY || "") : options.openrouterApiKey;
  if (!geminiKey && !openrouterKey) throw new Error("Translation provider is not configured");

  const geminiModel = String(options.model || process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const openrouterModel = String(options.openrouterModel || process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL).trim();
  const fetchImpl = options.fetchImpl || fetch;
  const prompt = [
    `Translate from ${LANGUAGE_NAMES[sourceLanguage]} (${sourceLanguage}) to ${LANGUAGE_NAMES[targetLanguage]} (${targetLanguage}).`,
    "This is a physical shop conversation. Preserve product names, brands, quantities, units, currency amounts, and bargaining intent exactly.",
    "Return only a JSON object {\"translation\": \"...\"}. Never add advice, products, prices, or explanations.",
    `Message: ${JSON.stringify(text)}`
  ].join("\n");

  let geminiError = null;
  if (geminiKey) {
    try {
      const translation = await translateWithGemini({ prompt, apiKey: geminiKey, model: geminiModel, fetchImpl });
      return { translation, sourceLanguage, targetLanguage, source: "gemini", model: geminiModel };
    } catch (error) {
      geminiError = error;
      if (!openrouterKey) throw error;
    }
  }

  try {
    const translation = await translateWithOpenRouter({ prompt, apiKey: openrouterKey, model: openrouterModel, fetchImpl });
    return { translation, sourceLanguage, targetLanguage, source: "openrouter", model: openrouterModel };
  } catch (openrouterError) {
    if (geminiError) throw new Error(`${geminiError.message}; OpenRouter fallback failed: ${openrouterError.message}`);
    throw openrouterError;
  }
}

module.exports = { LANGUAGE_NAMES, supportedLanguage, translateText };
