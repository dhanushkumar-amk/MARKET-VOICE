"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { minimumPrice, evaluateOffer, calculateCart, buildUpiUri, checkout } = require("../lib/commerce");

test("minimum margin uses deterministic gross-margin formula", () => assert.equal(minimumPrice(30, 25), 40));
test("minimum margin always rounds up to the next paise", () => assert.equal(minimumPrice(10, 17), 12.05));
test("rejects offer below floor and supplies safe counteroffer", () => {
  const result = evaluateOffer({ cost: 30, listedPrice: 50, marginPercent: 25, offer: 35 });
  assert.equal(result.accepted, false); assert.ok(result.counterOffer >= 40);
});
test("cart totals are exact and discount is capped", () => {
  assert.deepEqual(calculateCart([{ quantity: 2, unitPrice: 40 }, { quantity: 1, unitPrice: 30 }], 5).total, 105);
});
test("UPI URI is encoded and contains exact amount", () => {
  const uri = buildUpiUri({ upiId: "store@upi", businessName: "Sri Murugan Store", amount: 140, orderId: "MV-1001" });
  assert.match(uri, /^upi:\/\/pay\?/); assert.match(uri, /am=140.00/); assert.match(uri, /pn=Sri\+Murugan\+Store/);
});
test("checkout never permits negative stock", () => {
  assert.throws(() => checkout({ cart: [{ productId: "p1", name: "Rice", quantity: 3, unitPrice: 50 }], inventory: [{ id: "p1", stock: 2 }] }), /Insufficient stock/);
});
test("checkout deducts stock atomically from a copy", () => {
  const inventory = [{ id: "p1", stock: 5 }];
  const result = checkout({ cart: [{ productId: "p1", name: "Rice", quantity: 2, unitPrice: 50 }], inventory });
  assert.equal(result.inventory[0].stock, 3); assert.equal(inventory[0].stock, 5);
});
test("checkout rejects a line or cart discount below the configured floor", () => {
  const inventory = [{ id: "p1", stock: 5 }];
  assert.throws(() => checkout({
    cart: [{ productId: "p1", name: "Rice", quantity: 1, unitPrice: 36, cost: 30, marginPercent: 20 }],
    inventory
  }), /margin floor/);
  assert.throws(() => checkout({
    cart: [{ productId: "p1", name: "Rice", quantity: 1, unitPrice: 40, cost: 30, marginPercent: 20 }],
    inventory,
    discount: 3
  }), /safe margin allowance/);
});
