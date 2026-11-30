"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const commerce = require("./lib/commerce");
const nlp = require("./lib/nlp");

const ROOT = path.join(__dirname, "dist");
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const seenCheckouts = new Map();

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json" };
const send = (res, status, body, type = "application/json; charset=utf-8") => {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(body) : body);
};
const readJson = req => new Promise((resolve, reject) => {
  let data = "";
  req.on("data", chunk => { data += chunk; if (data.length > 1_000_000) reject(new Error("Request too large")); });
  req.on("end", () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error("Invalid JSON")); } });
  req.on("error", reject);
});

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/api/health") return send(res, 200, { status: "ok", service: "MarketVoice API" });
    if (req.method === "GET" && req.url === "/api/catalog") return send(res, 200, { catalog: nlp.DEFAULT_CATALOG });
    if (req.method === "POST" && req.url === "/api/parse") {
      const body = await readJson(req);
      return send(res, 200, nlp.parseVoiceInput(body.text, body.catalog));
    }
    if (req.method === "POST" && req.url === "/api/negotiate") return send(res, 200, commerce.evaluateOffer(await readJson(req)));
    if (req.method === "POST" && req.url === "/api/upi") return send(res, 200, { uri: commerce.buildUpiUri(await readJson(req)) });
    if (req.method === "POST" && req.url === "/api/checkout") {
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
    let pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = pathname === "/" ? path.join(ROOT, "index.html") : path.join(ROOT, pathname);
    if (!file.startsWith(ROOT)) return send(res, 403, { error: "Forbidden" });
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(ROOT, "index.html");
    const ext = path.extname(file);
    res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream", "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; connect-src 'self';" });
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
