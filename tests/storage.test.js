"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createStore } = require("../lib/storage");

test("SQLite store keeps merchant records isolated", () => {
  const store = createStore(":memory:");
  store.saveState("merchant-a", { settings: { businessName: "Store A" }, cart: [{ id: "rice" }] });
  store.saveState("merchant-b", { settings: { businessName: "Store B" }, cart: [] });

  assert.equal(store.getState("merchant-a").state.settings.businessName, "Store A");
  assert.equal(store.getState("merchant-a").state.cart.length, 1);
  assert.equal(store.getState("merchant-b").state.settings.businessName, "Store B");
  assert.equal(store.getState("merchant-b").state.cart.length, 0);
});

test("SQLite store updates only supplied sections", () => {
  const store = createStore(":memory:");
  store.saveState("merchant", { inventory: [{ id: "rice", stock: 10 }], discount: 0 });
  store.saveState("merchant", { discount: 5 });

  const restored = store.getState("merchant").state;
  assert.equal(restored.inventory[0].stock, 10);
  assert.equal(restored.discount, 5);
});

test("SQLite store records agent runs per merchant", () => {
  const store = createStore(":memory:");
  store.recordAgentRun("merchant-a", { message: "add rice", agent: "sales", intent: "ADD_ITEM", source: "deterministic", trace: [], latencyMs: 4 });
  store.recordAgentRun("merchant-b", { message: "stock rice", agent: "inventory", intent: "INVENTORY_QUERY", source: "gemini", trace: [], latencyMs: 9 });

  assert.equal(store.listAgentRuns("merchant-a").length, 1);
  assert.equal(store.listAgentRuns("merchant-a")[0].agent, "sales");
  assert.equal(store.listAgentRuns("merchant-b")[0].agent, "inventory");
});
