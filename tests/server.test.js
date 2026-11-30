"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
process.env.APP_ENV = "test";
process.env.AUTH_EMAIL = "merchant@test.local";
process.env.AUTH_PASSWORD = "test-password-123";
process.env.JWT_SECRET = "test-jwt-secret-that-is-long-enough-for-tests";
process.env.SQLITE_PATH = ":memory:";
process.env.GEMINI_API_KEY = "";
process.env.GOOGLE_API_KEY = "";
process.env.OPENROUTER_API_KEY = "";
const server = require("../server");

let authToken = "";

test.before(async () => {
  await new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => resolve());
    server.on("error", reject);
  });
  const login = await request("/api/auth/login", "POST", { email: process.env.AUTH_EMAIL, password: process.env.AUTH_PASSWORD }, {}, false);
  authToken = login.data.token;
});

test.after(async () => {
  await new Promise(resolve => server.close(resolve));
});

const request = (path, method = "GET", body = null, headers = {}, authenticate = true) => {
  return new Promise((resolve, reject) => {
    const port = server.address().port;
    const reqHeaders = { ...headers };
    if (authenticate && authToken) reqHeaders.Authorization = `Bearer ${authToken}`;
    let postData = "";
    if (body) {
      postData = JSON.stringify(body);
      reqHeaders["Content-Type"] = "application/json";
      reqHeaders["Content-Length"] = Buffer.byteLength(postData);
    }
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method,
        headers: reqHeaders
      },
      res => {
        let data = "";
        res.on("data", chunk => (data += chunk));
        res.on("end", () => {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode, headers: res.headers, data: parsed });
        });
      }
    );
    req.on("error", reject);
    if (postData) req.write(postData);
    req.end();
  });
};

test("GET /api/health returns ok", async () => {
  const res = await request("/api/health", "GET", null, {}, false);
  assert.equal(res.status, 200);
  assert.equal(res.data.status, "ok");
});

test("POST /api/auth/login returns a signed session", async () => {
  const res = await request("/api/auth/login", "POST", { email: process.env.AUTH_EMAIL, password: process.env.AUTH_PASSWORD }, {}, false);
  assert.equal(res.status, 200);
  assert.equal(res.data.user.role, "merchant");
  assert.equal(res.data.token.split(".").length, 3);
});

test("POST /api/auth/login rejects bad credentials", async () => {
  const res = await request("/api/auth/login", "POST", { email: process.env.AUTH_EMAIL, password: "wrong" }, {}, false);
  assert.equal(res.status, 401);
  assert.equal(res.data.error, "Invalid email or password");
});

test("protected APIs reject missing and malformed tokens", async () => {
  const missing = await request("/api/catalog", "GET", null, {}, false);
  const malformed = await request("/api/catalog", "GET", null, { Authorization: "Bearer broken.token" }, false);
  assert.equal(missing.status, 401);
  assert.equal(malformed.status, 401);
});

test("GET /api/auth/me restores the current session", async () => {
  const res = await request("/api/auth/me");
  assert.equal(res.status, 200);
  assert.equal(res.data.user.email, process.env.AUTH_EMAIL);
});

test("GET /api/config/status reports configuration without exposing secrets", async () => {
  const res = await request("/api/config/status");
  assert.equal(res.status, 200);
  assert.equal(res.data.mode, "local-demo");
  assert.equal(res.data.integrationsActive, false);
  assert.deepEqual(Object.keys(res.data.configured).sort(), ["auth", "database", "gemini", "gnani"]);
  assert.equal(res.data.configured.auth, true);
  assert.equal(res.data.configured.database, true);
  assert.equal(res.data.storage, "sqlite");
  assert.equal(JSON.stringify(res.data).includes("API_KEY"), false);
});

test("SQLite state API persists and restores merchant data", async () => {
  const state = {
    inventory: [{ id: "rice", name: "Rice", stock: 12 }],
    settings: { businessName: "Test Store" },
    orders: [{ orderId: "MV-SQLITE-1", total: 120 }],
    creditBook: [],
    cart: [],
    discount: 0,
    negotiations: []
  };
  const saved = await request("/api/state", "PUT", { state });
  assert.equal(saved.status, 200);
  assert.equal(saved.data.storage, "sqlite");
  assert.deepEqual(saved.data.sections.sort(), Object.keys(state).sort());

  const restored = await request("/api/state");
  assert.equal(restored.status, 200);
  assert.deepEqual(restored.data.state.inventory, state.inventory);
  assert.equal(restored.data.state.settings.businessName, "Test Store");
  assert.equal(restored.data.state.orders[0].orderId, "MV-SQLITE-1");
});

test("SQLite state API rejects unsupported empty state writes", async () => {
  const res = await request("/api/state", "PUT", { state: { unknown: true } });
  assert.equal(res.status, 400);
  assert.match(res.data.error, /No supported state sections/);
});

test("agent supervisor routes sales work and records an auditable run", async () => {
  const routed = await request("/api/agent/run", "POST", {
    message: "2 kg Ponni Rice",
    catalog: [{ id: "rice", name: "Ponni Rice", aliases: ["ponni rice", "rice"], unit: "kg", cost: 38, price: 52, stock: 30 }]
  });
  assert.equal(routed.status, 200);
  assert.equal(routed.data.agent, "sales");
  assert.equal(routed.data.intent, "ADD_ITEM");
  assert.equal(routed.data.items[0].quantity, 2);
  assert.equal(routed.data.source, "deterministic");
  assert.ok(routed.data.runId);

  const history = await request("/api/agent/runs?limit=5");
  assert.equal(history.status, 200);
  assert.equal(history.data.runs[0].agent, "sales");
  assert.equal(history.data.runs[0].intent, "ADD_ITEM");
});

test("GET /api/catalog returns default catalog items", async () => {
  const res = await request("/api/catalog");
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.data.catalog));
  assert.ok(res.data.catalog.length >= 5);
});

test("POST /api/parse processes voice text into structured intent", async () => {
  const res = await request("/api/parse", "POST", { text: "2 kg Ponni Rice" });
  assert.equal(res.status, 200);
  assert.equal(res.data.intent, "ADD_ITEM");
  assert.equal(res.data.items[0].product.name, "Ponni Rice");
  assert.equal(res.data.items[0].quantity, 2);
});

test("POST /api/translate preserves a same-language counter turn", async () => {
  const res = await request("/api/translate", "POST", { text: "2 kg Ponni Rice", sourceLanguage: "en-IN", targetLanguage: "en-IN" });
  assert.equal(res.status, 200);
  assert.equal(res.data.translation, "2 kg Ponni Rice");
  assert.equal(res.data.source, "same-language");
});

test("speech endpoint rejects unsupported browser audio before provider use", async () => {
  const res = await request("/api/speech/transcribe?language=ta-IN", "POST", {});
  assert.equal(res.status, 415);
  assert.match(res.data.error, /WAV/);
});

test("POST /api/negotiate evaluates customer price against margin floor", async () => {
  const res = await request("/api/negotiate", "POST", {
    cost: 38,
    listedPrice: 52,
    marginPercent: 20,
    offer: 45
  });
  assert.equal(res.status, 200);
  assert.equal(typeof res.data.accepted, "boolean");
  assert.ok(res.data.minimumPrice > 38);
});

test("POST /api/upi returns encoded upi uri", async () => {
  const res = await request("/api/upi", "POST", {
    upiId: "merchant@upi",
    businessName: "Sri Murugan Store",
    amount: 104,
    orderId: "MV-998877"
  });
  assert.equal(res.status, 200);
  assert.match(res.data.uri, /^upi:\/\/pay\?/);
});

test("POST /api/checkout deducts inventory and supports idempotency", async () => {
  const inventory = [
    { id: "p1", name: "Rice", stock: 10, unitPrice: 50 },
    { id: "p2", name: "Oil", stock: 5, unitPrice: 100 }
  ];
  const cart = [{ productId: "p1", name: "Rice", quantity: 2, unitPrice: 50 }];
  const key = "test-idem-" + Date.now();

  const res1 = await request("/api/checkout", "POST", { cart, inventory, idempotencyKey: key });
  assert.equal(res1.status, 201);
  assert.equal(res1.data.duplicate, false);
  assert.equal(res1.data.bill.total, 100);
  assert.equal(res1.data.inventory[0].stock, 8);

  // Duplicate request
  const res2 = await request("/api/checkout", "POST", { cart, inventory, idempotencyKey: key });
  assert.equal(res2.status, 200);
  assert.equal(res2.data.duplicate, true);
  assert.equal(res2.data.orderId, res1.data.orderId);
});

test("GET / serves index.html with appropriate headers", async () => {
  const res = await request("/");
  assert.equal(res.status, 200);
  assert.ok(res.headers["content-type"].includes("text/html"));
  assert.ok(res.data.includes("MarketVoice AI"));
});

test("serves the standalone app manifest, worker, and install icons", async () => {
  const manifest = await request("/manifest.webmanifest");
  assert.equal(manifest.status, 200);
  assert.match(manifest.headers["content-type"], /^application\/manifest\+json/);
  assert.equal(manifest.data.display, "standalone");
  const icons = manifest.data.icons;
  assert.deepEqual(icons.map(icon => icon.sizes), ["192x192", "512x512"]);

  const worker = await request("/sw.js");
  assert.equal(worker.status, 200);
  assert.match(worker.headers["content-type"], /^text\/javascript/);

  for (const icon of icons) {
    const response = await request(icon.src, "HEAD");
    assert.equal(response.status, 200);
    assert.equal(response.headers["content-type"], "image/png");
  }
});
