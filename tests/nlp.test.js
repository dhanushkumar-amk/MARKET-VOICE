"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { matchProduct, resolveProduct, parseQuantity, parseVoiceInput } = require("../lib/nlp");

test("matchProduct resolves exact and alias names across languages", () => {
  const rice = matchProduct("ponni rice");
  assert.equal(rice.id, "prod-rice-ponni");

  const oilTamil = matchProduct("kadalai ennai");
  assert.equal(oilTamil.id, "prod-oil-groundnut");

  const dalTamil = matchProduct("துவரம் பருப்பு");
  assert.equal(dalTamil.id, "prod-dal-toor");

  const saltHindi = matchProduct("namak");
  assert.equal(saltHindi.id, "prod-salt-tata");
});

test("parseQuantity resolves numeric quantities, units, and word representations", () => {
  assert.deepEqual(parseQuantity("2 kg"), { quantity: 2, unit: "kg" });
  assert.deepEqual(parseQuantity("500g"), { quantity: 0.5, unit: "g" });
  assert.deepEqual(parseQuantity("half"), { quantity: 0.5, unit: "unit" });
  assert.deepEqual(parseQuantity("rendu"), { quantity: 2, unit: "unit" });
  assert.deepEqual(parseQuantity("aadha"), { quantity: 0.5, unit: "unit" });
});

test("parseVoiceInput parses single and compound exact items to add", () => {
  const res1 = parseVoiceInput("2 kg Ponni Rice and 1 litre Groundnut Oil");
  assert.equal(res1.intent, "ADD_ITEM");
  assert.equal(res1.items.length, 2);
  assert.equal(res1.items[0].product.name, "Ponni Rice");
  assert.equal(res1.items[0].quantity, 2);
  assert.equal(res1.items[1].product.name, "Groundnut Oil");
  assert.equal(res1.items[1].quantity, 1);
});

test("generic oil is never guessed and Tamil coconut oil resolves correctly", () => {
  assert.equal(matchProduct("one litre oil"), null);
  assert.equal(resolveProduct("oil").status, "not_found");
  const coconut = parseVoiceInput("ஒரு லிட்டர் தேங்காய் எண்ணெய்");
  assert.equal(coconut.intent, "ADD_ITEM");
  assert.equal(coconut.items[0].product.id, "prod-oil-coconut");
  assert.equal(coconut.items[0].quantity, 1);
  assert.notEqual(coconut.items[0].product.id, "prod-oil-groundnut");
});

test("parseVoiceInput parses negotiation intent with offer price", () => {
  const res = parseVoiceInput("Customer says rice for 45");
  assert.equal(res.intent, "NEGOTIATE");
  assert.equal(res.product.name, "Ponni Rice");
  assert.equal(res.offerPrice, 45);
});

test("parseVoiceInput parses discount, clear cart, and checkout", () => {
  assert.equal(parseVoiceInput("Discount 15 rupees").intent, "APPLY_DISCOUNT");
  assert.equal(parseVoiceInput("Clear cart").intent, "CLEAR_CART");
  assert.equal(parseVoiceInput("Bill podu UPI").intent, "CHECKOUT");
});

test("other varieties of dal do not select Toor Dal through a generic alias", () => {
  for (const phrase of ["1 kg urad dal", "1 kg chana dal", "1 kg moong dal", "ஒரு kg கடலைப்பருப்பு", "ஒரு kg உளுந்தம்பருப்பு"]) {
    assert.ok(matchProduct(phrase));
    assert.notEqual(matchProduct(phrase).name, "Toor Dal");
  }
  assert.equal(matchProduct("1 kg toor dal").name, "Toor Dal");
});
