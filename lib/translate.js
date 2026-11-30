"use strict";

const LANGUAGE_NAMES = Object.freeze({
  "en-IN": "English", "hi-IN": "Hindi", "ta-IN": "Tamil", "te-IN": "Telugu",
  "kn-IN": "Kannada", "ml-IN": "Malayalam", "mr-IN": "Marathi", "bn-IN": "Bengali",
  "gu-IN": "Gujarati", "pa-IN": "Punjabi"
});

function supportedLanguage(code) {
  return Object.hasOwn(LANGUAGE_NAMES, String(code || ""));
}

async function translateText(input, options = {}) {
  const text = String(input.text || "").trim();
  const sourceLanguage = String(input.sourceLanguage || "");
  const targetLanguage = String(input.targetLanguage || "");
  if (!text || text.length > 2000) throw new Error("Translation text must contain 1 to 2000 characters");
  if (!supportedLanguage(sourceLanguage) || !supportedLanguage(targetLanguage)) throw new Error("Unsupported language selection");
  if (sourceLanguage === targetLanguage) return { translation: text, sourceLanguage, targetLanguage, source: "same-language" };

  const apiKey = options.apiKey === undefined ? (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "") : options.apiKey;
  if (!apiKey) throw new Error("Gemini translation is not configured");
  const model = String(options.model || process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  const fetchImpl = options.fetchImpl || fetch;
  const schema = {
    type: "object",
    properties: { translation: { type: "string" } },
    required: ["translation"],
    additionalProperties: false
  };
  const prompt = [
    `Translate from ${LANGUAGE_NAMES[sourceLanguage]} (${sourceLanguage}) to ${LANGUAGE_NAMES[targetLanguage]} (${targetLanguage}).`,
    "This is a physical shop conversation. Preserve product names, brands, quantities, units, currency amounts, and bargaining intent exactly.",
    "Return only the translated message. Never add advice, products, prices, or explanations.",
    `Message: ${JSON.stringify(text)}`
  ].join("\n");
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
  const parsed = JSON.parse(raw);
  const translation = String(parsed.translation || "").trim();
  if (!translation) throw new Error("Translation provider returned an empty translation");
  return { translation, sourceLanguage, targetLanguage, source: "gemini", model };
}

module.exports = { LANGUAGE_NAMES, supportedLanguage, translateText };
