"use strict";

const nlp = require("./nlp");

const INTENTS = Object.freeze([
  "ADD_ITEM",
  "REMOVE_ITEM",
  "CLEAR_CART",
  "NEGOTIATE",
  "APPLY_DISCOUNT",
  "CHECKOUT",
  "INVENTORY_QUERY",
  "CREDIT_SUMMARY",
  "UNKNOWN"
]);

const AGENT_BY_INTENT = Object.freeze({
  ADD_ITEM: "sales",
  REMOVE_ITEM: "sales",
  CLEAR_CART: "sales",
  NEGOTIATE: "negotiation",
  APPLY_DISCOUNT: "negotiation",
  CHECKOUT: "checkout",
  INVENTORY_QUERY: "inventory",
  CREDIT_SUMMARY: "credit",
  UNKNOWN: "clarification"
});

const AGENT_LABELS = Object.freeze({
  supervisor: "Supervisor agent",
  sales: "Sales agent",
  negotiation: "Negotiation agent",
  inventory: "Inventory agent",
  credit: "Credit agent",
  checkout: "Checkout agent",
  clarification: "Clarification agent"
});

function usableModel(value) {
  const model = String(value || "").trim();
  return model && model !== "\\" ? model : "gemini-2.5-flash";
}

function deterministicDecision(message, catalog) {
  const text = String(message || "");
  const lower = text.toLowerCase();
  const product = nlp.matchProduct(text, catalog);
  if (/(stock|inventory|left|remaining|balance stock|எவ்வளவு|மீதம்|बाकी)/i.test(lower)) {
    return { intent: "INVENTORY_QUERY", productId: product?.id || "", items: [], offerPrice: 0, amount: 0, method: "CASH", confidence: product ? 0.98 : 0.7 };
  }
  if (/(credit|khata|udhaar|outstanding|கடன்|उधार)/i.test(lower) && /(total|summary|how much|report|எவ்வளவு|कितना)/i.test(lower)) {
    return { intent: "CREDIT_SUMMARY", productId: "", items: [], offerPrice: 0, amount: 0, method: "CASH", confidence: 0.95 };
  }
  const parsed = nlp.parseVoiceInput(text, catalog);
  return {
    intent: INTENTS.includes(parsed.intent) ? parsed.intent : "UNKNOWN",
    productId: parsed.product?.id || "",
    items: (parsed.items || []).map(item => ({ productId: item.product.id, quantity: item.quantity })),
    offerPrice: Number(parsed.offerPrice || 0),
    amount: Number(parsed.amount || 0),
    method: parsed.method === "UPI" ? "UPI" : "CASH",
    confidence: parsed.intent === "UNKNOWN" ? 0.25 : 0.99
  };
}

async function geminiDecision({ message, catalog, speakerMode, apiKey, model, fetchImpl }) {
  const publicCatalog = catalog.map(item => ({
    id: item.id,
    name: item.name,
    aliases: item.aliases || [],
    unit: item.unit,
    price: item.price,
    stock: item.stock
  }));
  const schema = {
    type: "object",
    properties: {
      intent: { type: "string", enum: INTENTS },
      productId: { type: "string" },
      items: {
        type: "array",
        items: {
          type: "object",
          properties: { productId: { type: "string" }, quantity: { type: "number" } },
          required: ["productId", "quantity"],
          additionalProperties: false
        }
      },
      offerPrice: { type: "number" },
      amount: { type: "number" },
      method: { type: "string", enum: ["CASH", "UPI"] },
      confidence: { type: "number", minimum: 0, maximum: 1 }
    },
    required: ["intent", "productId", "items", "offerPrice", "amount", "method", "confidence"],
    additionalProperties: false
  };
  const prompt = [
    "You are the MarketVoice supervisor agent for an Indian merchant.",
    "Classify and extract the user's commerce request. You route work; you never calculate margins, approve discounts, mutate stock, or complete payment.",
    "Use only product IDs from the supplied catalog. For ambiguity return UNKNOWN. Preserve exact quantities and prices.",
    `Speaker mode: ${speakerMode === "merchant" ? "merchant" : "customer"}`,
    `Catalog: ${JSON.stringify(publicCatalog)}`,
    `Request: ${JSON.stringify(String(message || ""))}`
  ].join("\n");
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, maxOutputTokens: 2048, responseMimeType: "application/json", responseJsonSchema: schema }
    }),
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`Gemini request failed (${response.status}): ${body.error?.message || "provider error"}`);
  const text = body.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("");
  if (!text) throw new Error("Gemini returned no structured decision");
  return JSON.parse(text);
}

async function openrouterDecision({ message, catalog, speakerMode, apiKey, model, fetchImpl }) {
  const publicCatalog = catalog.map(item => ({ id: item.id, name: item.name, unit: item.unit, price: item.price, stock: item.stock, aliases: item.aliases || [] }));
  const prompt = [
    "You are the MarketVoice supervisor agent for an Indian merchant.",
    "Classify and extract the user's commerce request. You route work; you never calculate margins, approve discounts, mutate stock, or complete payment.",
    "Use only product IDs from the supplied catalog. For ambiguity return UNKNOWN. Preserve exact quantities and prices.",
    `Return strictly valid JSON with keys: intent (${INTENTS.join("|")}), productId (string), items ([{productId, quantity}]), offerPrice (number), amount (number), method ("CASH"|"UPI"), confidence (0..1).`,
    `Speaker mode: ${speakerMode === "merchant" ? "merchant" : "customer"}`,
    `Catalog: ${JSON.stringify(publicCatalog)}`,
    `Request: ${JSON.stringify(String(message || ""))}`
  ].join("\n");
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
      max_tokens: 2048,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Return strictly valid JSON only." },
        { role: "user", content: prompt }
      ]
    }),
    signal: AbortSignal.timeout(15000)
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`OpenRouter request failed (${response.status}): ${body.error?.message || "provider error"}`);
  const raw = String(body.choices?.[0]?.message?.content || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  if (!raw) throw new Error("OpenRouter returned no structured decision");
  return JSON.parse(raw);
}

function normalizeDecision(decision, catalog) {
  const productById = new Map(catalog.map(product => [product.id, product]));
  const intent = INTENTS.includes(decision.intent) ? decision.intent : "UNKNOWN";
  const items = Array.isArray(decision.items) ? decision.items
    .map(item => ({ product: productById.get(String(item.productId)), quantity: Number(item.quantity) }))
    .filter(item => item.product && Number.isFinite(item.quantity) && item.quantity > 0 && item.quantity <= 1000)
    .map(item => ({ ...item, unit: item.product.unit })) : [];
  const product = productById.get(String(decision.productId || "")) || items[0]?.product || null;
  if (intent === "ADD_ITEM" && !items.length) return { intent: "UNKNOWN", items: [], product: null };
  if (["NEGOTIATE", "REMOVE_ITEM", "INVENTORY_QUERY"].includes(intent) && !product) return { intent: "UNKNOWN", items: [], product: null };
  return {
    intent,
    items,
    product,
    offerPrice: Math.max(0, Number(decision.offerPrice || 0)),
    amount: Math.max(0, Number(decision.amount || 0)),
    method: decision.method === "UPI" ? "UPI" : "CASH",
    confidence: Math.min(1, Math.max(0, Number(decision.confidence || 0)))
  };
}

function buildReply(result, context) {
  if (result.intent === "ADD_ITEM") return `I found ${result.items.length} bill item${result.items.length === 1 ? "" : "s"}. Review and confirm before adding.`;
  if (result.intent === "NEGOTIATE") return `Negotiation agent captured the ₹${result.offerPrice} offer for ${result.product.name}. The pricing tool will enforce your margin floor.`;
  if (result.intent === "REMOVE_ITEM") return `Sales agent prepared removal of ${result.product.name}.`;
  if (result.intent === "CLEAR_CART") return "The current bill can be cleared after confirmation.";
  if (result.intent === "APPLY_DISCOUNT") return `Negotiation agent captured a ₹${result.amount} discount request. Checkout policy will validate it.`;
  if (result.intent === "CHECKOUT") return `Checkout agent prepared ${result.method} checkout. Merchant confirmation is required.`;
  if (result.intent === "INVENTORY_QUERY") return `${result.product.name} has ${result.product.stock} ${result.product.unit} in stock.`;
  if (result.intent === "CREDIT_SUMMARY") return `Credit agent found ₹${Number(context.creditTotal || 0).toLocaleString("en-IN")} outstanding across ${Number(context.creditAccounts || 0)} accounts.`;
  return "I could not match that safely. Name the exact product and quantity, or add the product to inventory first.";
}

function decisionUsesExplicitProducts(decision, message, catalog) {
  if (!["ADD_ITEM", "REMOVE_ITEM", "NEGOTIATE", "INVENTORY_QUERY"].includes(decision.intent)) return true;
  const parsed = nlp.parseVoiceInput(message, catalog);
  const explicit = new Set((parsed.items || []).map(item => item.product.id));
  if (parsed.product?.id) explicit.add(parsed.product.id);
  const requested = new Set((decision.items || []).map(item => String(item.productId || "")).filter(Boolean));
  if (decision.productId) requested.add(String(decision.productId));
  return explicit.size > 0 && [...requested].every(id => explicit.has(id));
}

async function runCommerceAgent(input, options = {}) {
  const started = Date.now();
  const catalog = Array.isArray(input.catalog) ? input.catalog : nlp.DEFAULT_CATALOG;
  const apiKey = options.apiKey === undefined ? (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "") : options.apiKey;
  const openrouterApiKey = options.openrouterApiKey === undefined ? (process.env.OPENROUTER_API_KEY || "") : options.openrouterApiKey;
  const model = usableModel(options.model === undefined ? process.env.GEMINI_MODEL : options.model);
  const openrouterModel = String(options.openrouterModel || process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash").trim() || "google/gemini-2.5-flash";
  const fetchImpl = options.fetchImpl || fetch;
  let rawDecision;
  let source = "deterministic";
  let activeModel = null;
  let providerError = null;
  if (apiKey) {
    try {
      rawDecision = await geminiDecision({ message: input.message, catalog, speakerMode: input.speakerMode, apiKey, model, fetchImpl });
      if (!decisionUsesExplicitProducts(rawDecision, input.message, catalog)) throw new Error("Model product choice was not supported by an explicit catalogue alias");
      source = "gemini";
      activeModel = model;
    } catch (error) {
      rawDecision = null;
      providerError = error.message;
    }
  }
  if (!rawDecision && openrouterApiKey) {
    try {
      rawDecision = await openrouterDecision({ message: input.message, catalog, speakerMode: input.speakerMode, apiKey: openrouterApiKey, model: openrouterModel, fetchImpl });
      if (!decisionUsesExplicitProducts(rawDecision, input.message, catalog)) throw new Error("Model product choice was not supported by an explicit catalogue alias");
      source = "openrouter";
      activeModel = openrouterModel;
    } catch (error) {
      rawDecision = null;
      providerError = providerError ? `${providerError}; OpenRouter: ${error.message}` : error.message;
    }
  }
  if (!rawDecision) rawDecision = deterministicDecision(input.message, catalog);
  let result = normalizeDecision(rawDecision, catalog);
  if (result.intent === "UNKNOWN" && (source === "gemini" || source === "openrouter")) {
    const fallback = normalizeDecision(deterministicDecision(input.message, catalog), catalog);
    if (fallback.intent !== "UNKNOWN") {
      result = fallback;
      source = "deterministic-fallback";
    }
  }
  const agent = AGENT_BY_INTENT[result.intent] || "clarification";
  const tool = result.intent === "NEGOTIATE" ? "margin_policy" : result.intent === "INVENTORY_QUERY" ? "inventory_lookup" : result.intent === "CREDIT_SUMMARY" ? "credit_ledger" : result.intent === "CHECKOUT" ? "checkout_guard" : "catalog_parser";
  return {
    ...result,
    unresolved: ["ADD_ITEM", "UNKNOWN"].includes(result.intent) ? nlp.parseVoiceInput(input.message, catalog).unresolved || [] : [],
    agent,
    agentLabel: AGENT_LABELS[agent],
    reply: buildReply(result, input),
    requiresApproval: ["NEGOTIATE", "APPLY_DISCOUNT", "CHECKOUT"].includes(result.intent),
    source,
    model: (source === "gemini" || source === "openrouter") ? activeModel : null,
    providerError,
    trace: [
      { agent: "supervisor", label: AGENT_LABELS.supervisor, status: "completed", detail: `Routed ${result.intent.toLowerCase().replaceAll("_", " ")}` },
      { agent, label: AGENT_LABELS[agent], status: "completed", detail: buildReply(result, input) },
      { tool, label: tool.replaceAll("_", " "), status: "ready", detail: "Deterministic server tool" }
    ],
    latencyMs: Date.now() - started
  };
}

module.exports = { AGENT_BY_INTENT, AGENT_LABELS, INTENTS, deterministicDecision, normalizeDecision, runCommerceAgent, usableModel };
