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
