"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const commerce = require("./lib/commerce");
const nlp = require("./lib/nlp");
const { runCommerceAgent, usableModel } = require("./lib/agent");
const { translateText } = require("./lib/translate");
const { transcribeAudio, synthesizeSpeech } = require("./lib/gnani");

function loadLocalEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadLocalEnv();

const { createStore } = require("./lib/storage");

const ROOT = path.join(__dirname, "public");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const APP_ENV = process.env.APP_ENV || "development";
const AUTH_EMAIL = process.env.AUTH_EMAIL || "merchant@marketvoice.local";
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || "marketvoice-demo";
const JWT_SECRET = process.env.JWT_SECRET || "marketvoice-local-development-secret-change-me";
const JWT_EXPIRES_SECONDS = Math.min(Math.max(Number(process.env.JWT_EXPIRES_SECONDS || 28800), 300), 86400);
const JWT_ISSUER = "marketvoice-local";
const JWT_AUDIENCE = "marketvoice-web";
const seenCheckouts = new Map();
const store = createStore();

if (APP_ENV === "production" && (!process.env.JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET === "replace-with-at-least-32-random-characters" || JWT_SECRET === "marketvoice-local-development-secret-change-me" || AUTH_PASSWORD === "marketvoice-demo" || !process.env.AUTH_PASSWORD)) {
  throw new Error("Production requires JWT_SECRET (32+ characters) and AUTH_PASSWORD");
}

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json; charset=utf-8" };
const send = (res, status, body, type = "application/json; charset=utf-8") => {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(body) : body);
};
const sendBuffer = (res, status, body, type) => {
  res.writeHead(status, { "Content-Type": type, "Content-Length": body.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(body);
};
const readJson = req => new Promise((resolve, reject) => {
  let data = "";
  req.on("data", chunk => { data += chunk; if (data.length > 1_000_000) reject(new Error("Request too large")); });
  req.on("end", () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error("Invalid JSON")); } });
  req.on("error", reject);
});
const readBuffer = (req, maxBytes = 8_000_000) => new Promise((resolve, reject) => {
  const chunks = [];
  let size = 0;
  let failed = false;
  req.on("data", chunk => {
    if (failed) return;
    size += chunk.length;
    if (size > maxBytes) {
      failed = true;
      reject(new Error("Audio exceeds the 8 MB limit"));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on("end", () => { if (!failed) resolve(Buffer.concat(chunks)); });
  req.on("error", error => { if (!failed) reject(error); });
});

const encode = value => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
const constantTimeEqual = (left, right) => {
  const leftHash = crypto.createHash("sha256").update(String(left)).digest();
  const rightHash = crypto.createHash("sha256").update(String(right)).digest();
  return crypto.timingSafeEqual(leftHash, rightHash);
};
const signJwt = user => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    sub: "local-merchant",
    email: user.email,
    role: "merchant",
    iss: JWT_ISSUER,
    aud: JWT_AUDIENCE,
    iat: issuedAt,
    exp: issuedAt + JWT_EXPIRES_SECONDS,
    jti: crypto.randomUUID()
  });
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${payload}`).digest("base64url");
  return { token: `${header}.${payload}.${signature}`, expiresAt: (issuedAt + JWT_EXPIRES_SECONDS) * 1000 };
};
const verifyJwt = token => {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid token");
  const [encodedHeader, encodedPayload, signature] = parts;
  const expected = crypto.createHmac("sha256", JWT_SECRET).update(`${encodedHeader}.${encodedPayload}`).digest("base64url");
  if (!constantTimeEqual(signature, expected)) throw new Error("Invalid token");
  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(encodedHeader, "base64url").toString("utf8"));
    payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    throw new Error("Invalid token");
  }
  const now = Math.floor(Date.now() / 1000);
  if (header.alg !== "HS256" || header.typ !== "JWT") throw new Error("Invalid token");
  if (payload.iss !== JWT_ISSUER || payload.aud !== JWT_AUDIENCE || payload.exp <= now) throw new Error("Token expired or invalid");
  return payload;
};
const authenticate = req => {
  const match = String(req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
  if (!match) throw new Error("Authentication required");
  return verifyJwt(match[1]);
};

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url, "http://localhost");
    const pathname = decodeURIComponent(requestUrl.pathname);
    if (req.method === "GET" && pathname === "/api/health") return send(res, 200, { status: "ok", service: "MarketVoice API" });
    if (req.method === "POST" && pathname === "/api/auth/login") {
      const body = await readJson(req);
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!constantTimeEqual(email, AUTH_EMAIL.toLowerCase()) || !constantTimeEqual(password, AUTH_PASSWORD)) {
        return send(res, 401, { error: "Invalid email or password" });
      }
      const signed = signJwt({ email: AUTH_EMAIL });
      return send(res, 200, { ...signed, user: { id: "local-merchant", email: AUTH_EMAIL, role: "merchant" } });
    }

    if (pathname.startsWith("/api/")) {
      try {
        req.auth = authenticate(req);
      } catch (error) {
        return send(res, 401, { error: error.message });
      }
    }

    if (req.method === "GET" && pathname === "/api/auth/me") return send(res, 200, {
      user: { id: req.auth.sub, email: req.auth.email, role: req.auth.role },
      expiresAt: req.auth.exp * 1000
    });
    if (req.method === "GET" && pathname === "/api/config/status") {
      const hasGemini = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
      const hasOpenRouter = Boolean(process.env.OPENROUTER_API_KEY);
      return send(res, 200, {
        mode: "local-demo",
        integrationsActive: hasGemini || hasOpenRouter,
        storage: "sqlite",
        configured: {
          auth: true,
          database: true,
          gnani: Boolean(process.env.GNANI_API_KEY),
          gemini: hasGemini
        },
        agent: {
          enabled: true,
          provider: hasGemini ? "gemini" : hasOpenRouter ? "openrouter" : "deterministic",
          model: hasGemini ? usableModel(process.env.GEMINI_MODEL) : (process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash")
        }
      });
    }
    if (req.method === "GET" && pathname === "/api/state") {
      const result = store.getState(req.auth.sub);
      return send(res, 200, { ...result, storage: "sqlite" });
    }
    if (req.method === "PUT" && pathname === "/api/state") {
      const body = await readJson(req);
      return send(res, 200, { ...store.saveState(req.auth.sub, body.state), storage: "sqlite" });
    }
    if (req.method === "DELETE" && pathname === "/api/state") {
      return send(res, 200, { ...store.clearState(req.auth.sub), storage: "sqlite" });
    }
    if (req.method === "POST" && pathname === "/api/agent/run") {
      const body = await readJson(req);
      const message = String(body.message || "").trim();
      if (!message || message.length > 4000) return send(res, 400, { error: "Message must contain 1 to 4000 characters" });
      const result = await runCommerceAgent({
        message,
        catalog: Array.isArray(body.catalog) ? body.catalog : nlp.DEFAULT_CATALOG,
        cart: Array.isArray(body.cart) ? body.cart : [],
        speakerMode: body.speakerMode === "merchant" ? "merchant" : "customer",
        creditTotal: Number(body.creditTotal || 0),
        creditAccounts: Number(body.creditAccounts || 0)
      });
      const audit = store.recordAgentRun(req.auth.sub, { message, ...result, status: "completed" });
      return send(res, 200, { ...result, runId: audit.id, createdAt: audit.createdAt });
    }
    if (req.method === "POST" && pathname === "/api/translate") {
      const result = await translateText(await readJson(req));
      return send(res, 200, result);
    }
    if (req.method === "POST" && pathname === "/api/speech/transcribe") {
      const contentType = String(req.headers["content-type"] || "");
      if (!contentType.startsWith("audio/wav")) return send(res, 415, { error: "Send recorded audio as WAV" });
      const result = await transcribeAudio({
        audio: await readBuffer(req),
        languageCode: requestUrl.searchParams.get("language") || "indic-auto",
        contentType: "audio/wav"
      });
      return send(res, 200, result);
    }
    if (req.method === "POST" && pathname === "/api/speech/synthesize") {
      const result = await synthesizeSpeech(await readJson(req));
      return sendBuffer(res, 200, result.audio, result.contentType);
    }
    if (req.method === "GET" && pathname === "/api/agent/runs") {
      return send(res, 200, { runs: store.listAgentRuns(req.auth.sub, requestUrl.searchParams.get("limit")) });
    }
    if (req.method === "GET" && pathname === "/api/catalog") return send(res, 200, { catalog: nlp.DEFAULT_CATALOG });
    if (req.method === "POST" && pathname === "/api/parse") {
      const body = await readJson(req);
      return send(res, 200, nlp.parseVoiceInput(body.text, body.catalog));
    }
    if (req.method === "POST" && pathname === "/api/negotiate") return send(res, 200, commerce.evaluateOffer(await readJson(req)));
    if (req.method === "POST" && pathname === "/api/upi") return send(res, 200, { uri: commerce.buildUpiUri(await readJson(req)) });
    if (req.method === "POST" && pathname === "/api/checkout") {
      const body = await readJson(req);
      const key = String(req.headers["idempotency-key"] || body.idempotencyKey || "");
      if (!key) return send(res, 400, { error: "Idempotency key required" });
      if (seenCheckouts.has(key)) return send(res, 200, { ...seenCheckouts.get(key), duplicate: true });
      const result = commerce.checkout(body);
      const response = { ...result, orderId: `MV-${Date.now().toString().slice(-6)}`, duplicate: false };
      seenCheckouts.set(key, response);
      return send(res, 201, response);
    }
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Method not allowed" });
    const requestedFile = pathname === "/" ? "index.html" : pathname.replace(/^[/\\]+/, "");
    let file = path.resolve(ROOT, requestedFile);
    if (file !== ROOT && !file.startsWith(`${ROOT}${path.sep}`)) return send(res, 403, { error: "Forbidden" });
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(ROOT, "index.html");
    const ext = path.extname(file);
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream", "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self';" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  } catch (error) {
    send(res, 400, { error: error.message || "Request failed", requestId: crypto.randomUUID() });
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`MarketVoice AI running at http://${HOST}:${PORT}`));
}

module.exports = server;
