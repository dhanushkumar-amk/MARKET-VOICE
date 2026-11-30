"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { chromium } = require("playwright-core");

process.env.APP_ENV = "test";
process.env.SQLITE_PATH = ":memory:";
process.env.AUTH_EMAIL = "merchant@marketvoice.local";
process.env.AUTH_PASSWORD = "marketvoice-demo";
process.env.GNANI_API_KEY = "";
process.env.GEMINI_API_KEY = "";
process.env.GOOGLE_API_KEY = "";
const server = require("../../server");
const catalog = require("../../public/catalog");

test("merchant checks stock, sells sunflower oil and restores the order after reload", async t => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));

  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: process.env.CI ? ["--no-sandbox", "--disable-setuid-sandbox"] : []
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("http://127.0.0.1:" + server.address().port);
    await page.locator("#fillDemoLogin").click();
    await page.locator("#loginSubmit").click();
    const navigate = route => page.locator('#nav [data-route="' + route + '"]').click();
    await navigate("inventory");
    assert.ok(catalog.length >= 150);
    assert.equal(new Set(catalog.map(p => p.id)).size, catalog.length);
    assert.equal(await page.locator("#inventoryTableBody tr").count(), catalog.length);
    await navigate("orders");
    await page.getByRole("link", { name: "New sale" }).click();
    await page.locator("#browseProductsBtn").click();
    await page.locator("#productPickerSearch").fill("Sunflower Oil");
    await page.locator("[data-pick]").click();
    await page.locator("#payCashBtn").click();
    await page.locator("#confirmCheckoutBtn").click();
    await page.locator(".receipt").filter({ hasText: "Sunflower Oil" }).waitFor();
    await page.locator(".modal-close").click();
    await navigate("orders");
    await page.reload();
    await page.locator("#ordersTableBody tr").first().filter({ hasText: "Sunflower Oil" }).waitFor();
    await navigate("inventory");
    await page.locator("#invSearchInput").fill("Sunflower Oil");
    await page.locator("#inventoryTableBody tr").filter({ hasText: "24 litre" }).waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
