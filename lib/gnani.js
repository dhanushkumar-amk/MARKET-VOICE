"use strict";

const VOICE_BY_LANGUAGE = Object.freeze({
  "en-IN": "Kaveri", "hi-IN": "Nalini", "ta-IN": "Trisha", "te-IN": "Suhana",
  "kn-IN": "Saanvi", "ml-IN": "Reshma", "mr-IN": "Ishaan", "bn-IN": "Kirra",
  "gu-IN": "Falak", "pa-IN": "Mehuli"
});

function requireKey(options) {
  const apiKey = options.apiKey === undefined ? process.env.GNANI_API_KEY : options.apiKey;
  if (!apiKey) throw new Error("Gnani speech is not configured");
  return apiKey;
}

async function transcribeAudio({ audio, languageCode, contentType = "audio/wav" }, options = {}) {
  if (!Buffer.isBuffer(audio) || !audio.length) throw new Error("Audio is required");
  if (audio.length > 8_000_000) throw new Error("Audio exceeds the 8 MB limit");
  const apiKey = requireKey(options);
  const fetchImpl = options.fetchImpl || fetch;
  const form = new FormData();
  form.append("audio_file", new Blob([audio], { type: contentType }), "marketvoice.wav");
  form.append("model", "prisma-v3.0");
  form.append("language_code", languageCode || "indic-auto");
  form.append("format", "transcribe");
  form.append("topic", "Indian kirana store products, quantities, prices and bargaining");
  const response = await fetchImpl(options.url || process.env.GNANI_STT_URL || "https://api.vachana.ai/stt/v3", {
    method: "POST",
    headers: { "X-API-Key-ID": apiKey },
    body: form,
    signal: AbortSignal.timeout(60000)
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.success) throw new Error(body.message || body.error?.message || `Gnani STT failed (${response.status})`);
  const transcript = String(body.transcript || "").trim();
  if (!transcript) throw new Error("Gnani returned an empty transcript");
  return { transcript, detectedLanguageCode: body.detected_language_code || languageCode, model: body.model, requestId: body.request_id, latency: body.end_to_end_latency };
}

async function synthesizeSpeech({ text, languageCode }, options = {}) {
  const cleanText = String(text || "").trim();
  if (!cleanText || cleanText.length > 2000) throw new Error("Speech text must contain 1 to 2000 characters");
  const apiKey = requireKey(options);
  const fetchImpl = options.fetchImpl || fetch;
  const language = VOICE_BY_LANGUAGE[languageCode] ? languageCode : "en-IN";
  const response = await fetchImpl(options.url || process.env.GNANI_TTS_URL || "https://api.vachana.ai/api/v1/tts/inference", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key-ID": apiKey },
    body: JSON.stringify({
      text: cleanText,
      voice: (language === "ta-IN" && process.env.GNANI_TAMIL_VOICE) || VOICE_BY_LANGUAGE[language],
      model: "timbre-v2.5",
      language,
      speed: language === "ta-IN" ? 0.92 : 1,
      audio_config: { encoding: "linear_pcm", container: "wav", num_channels: 1, sample_rate: 48000, sample_width: 2 }
    }),
    signal: AbortSignal.timeout(60000)
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || body.error?.message || `Gnani TTS failed (${response.status})`);
  }
  let audio = Buffer.from(await response.arrayBuffer());
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("json") || audio[0] === 123) {
    const body = JSON.parse(audio.toString("utf8"));
    const encoded = body.audio_content ?? body.audio_data ?? body.audio ?? body.data?.audio;
    if (typeof encoded !== "string") throw new Error("Speech service returned no audio");
    audio = Buffer.from(encoded.replace(/^data:audio\/[^,]+,/, ""), "base64");
  }
  if (audio.toString("ascii", 0, 4) === "RIFF" && audio.toString("ascii", 8, 12) === "WAVE") {
    return { audio, contentType: "audio/wav" };
  }
  if (audio.length && contentType.startsWith("audio/")) return { audio, contentType };
  throw new Error("Speech service returned an unsupported audio format");
}

module.exports = { VOICE_BY_LANGUAGE, transcribeAudio, synthesizeSpeech };
