"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { translateText, supportedLanguage } = require("../lib/translate");

test("translation supports ten verified Indian language options", () => {
  for (const code of ["en-IN", "hi-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "mr-IN", "bn-IN", "gu-IN", "pa-IN"]) {
    assert.equal(supportedLanguage(code), true);
  }
  assert.equal(supportedLanguage("xx-IN"), false);
});

test("same-language turns preserve the original message", async () => {
  const result = await translateText({ text: "2 kg Ponni Rice", sourceLanguage: "en-IN", targetLanguage: "en-IN" }, { apiKey: "" });
  assert.equal(result.translation, "2 kg Ponni Rice");
  assert.equal(result.source, "same-language");
});

test("Gemini translation returns schema-validated translated text", async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify({ translation: "எனக்கு இரண்டு கிலோ பொன்னி அரிசி வேண்டும்" }) }] } }] })
  });
  const result = await translateText({ text: "मुझे दो किलो पोन्नी चावल चाहिए", sourceLanguage: "hi-IN", targetLanguage: "ta-IN" }, { apiKey: "test", fetchImpl, model: "test-model" });
  assert.match(result.translation, /இரண்டு கிலோ/);
  assert.equal(result.source, "gemini");
});

test("falls back to OpenRouter when Gemini quota is exceeded", async () => {
  const fetchImpl = async (url) => {
    if (String(url).includes("generativelanguage.googleapis.com")) {
      return {
        ok: false,
        status: 429,
        json: async () => ({ error: { message: "You exceeded your current quota" } })
      };
    }
    return {
      ok: true,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({ translation: "One kg rice, one kg green gram." }) } }] })
    };
  };
  const result = await translateText(
    { text: "ஒரு 1 kg அரிசி, ஒரு 1 kg பாசிப்பயிறு.", sourceLanguage: "ta-IN", targetLanguage: "en-IN" },
    { apiKey: "gemini-key", openrouterApiKey: "or-key", fetchImpl, openrouterModel: "google/gemini-2.5-flash" }
  );
  assert.equal(result.translation, "One kg rice, one kg green gram.");
  assert.equal(result.source, "openrouter");
});

test("uses OpenRouter directly when Gemini key is omitted", async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: "```json\n{\"translation\":\"2 kg Ponni Rice\"}\n```" } }] })
  });
  const result = await translateText(
    { text: "2 கிலோ பொன்னி அரிசி", sourceLanguage: "ta-IN", targetLanguage: "en-IN" },
    { apiKey: "", openrouterApiKey: "or-key", fetchImpl }
  );
  assert.equal(result.translation, "2 kg Ponni Rice");
  assert.equal(result.source, "openrouter");
});
