"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { runCommerceAgent, usableModel } = require("../lib/agent");
const { DEFAULT_CATALOG } = require("../lib/nlp");

test("supervisor routes cart additions to the sales agent", async () => {
  const result = await runCommerceAgent({ message: "2 kg Ponni Rice", catalog: DEFAULT_CATALOG }, { apiKey: "" });
  assert.equal(result.agent, "sales");
  assert.equal(result.intent, "ADD_ITEM");
  assert.equal(result.items[0].quantity, 2);
  assert.equal(result.trace[0].agent, "supervisor");
});

test("supervisor routes inventory questions to the inventory agent", async () => {
  const result = await runCommerceAgent({ message: "How much Ponni rice stock is left?", catalog: DEFAULT_CATALOG }, { apiKey: "" });
  assert.equal(result.agent, "inventory");
  assert.equal(result.intent, "INVENTORY_QUERY");
  assert.match(result.reply, /120 kg/);
});

test("supervisor routes credit summaries without exposing customer records", async () => {
  const result = await runCommerceAgent({ message: "Give me total khata summary", catalog: DEFAULT_CATALOG, creditTotal: 4250, creditAccounts: 4 }, { apiKey: "" });
  assert.equal(result.agent, "credit");
  assert.equal(result.intent, "CREDIT_SUMMARY");
  assert.match(result.reply, /4,250/);
});

test("malformed configured model falls back to a verified default", () => {
  assert.equal(usableModel("\\"), "gemini-2.5-flash");
});

test("asks about each unresolved product in a mixed order", async () => {
  const result = await runCommerceAgent({ message: "1 kg Ponni Rice, 1 kg dal, 1 litre sunflower oil" }, { apiKey: "" });
  assert.equal(result.items[0].product.name, "Ponni Rice");
  assert.equal(result.items[1].product.name, "Sunflower Oil");
  assert.deepEqual(result.unresolved.map(line => line.text), ["1 kg dal"]);
});

test("agent falls back to OpenRouter when Gemini fails", async () => {
  const fetchImpl = async (url) => {
    if (String(url).includes("generativelanguage.googleapis.com")) {
      return {
        ok: false,
        status: 429,
        json: async () => ({ error: { message: "Quota exceeded" } })
      };
    }
    return {
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              intent: "ADD_ITEM",
              productId: "prod-rice-ponni",
              items: [{ productId: "prod-rice-ponni", quantity: 2 }],
              offerPrice: 0,
              amount: 0,
              method: "CASH",
              confidence: 0.95
            })
          }
        }]
      })
    };
  };
  const result = await runCommerceAgent(
    { message: "2 kg Ponni Rice", catalog: DEFAULT_CATALOG },
    { apiKey: "gemini-key", openrouterApiKey: "or-key", fetchImpl, openrouterModel: "google/gemini-2.5-flash" }
  );
  assert.equal(result.source, "openrouter");
  assert.equal(result.intent, "ADD_ITEM");
  assert.equal(result.items[0].quantity, 2);
});
