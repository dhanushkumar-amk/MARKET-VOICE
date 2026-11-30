"use strict";

const { spawn, spawnSync } = require("node:child_process");
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const edge = spawn("C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", [
    "--headless=new",
    "--disable-gpu",
    "--remote-debugging-port=9222",
    "--user-data-dir=C:\\Users\\Star\\developer\\WisperFlow Hackthon\\.edge-ui-test",
    "http://127.0.0.1:3000/"
  ], { stdio: "ignore", windowsHide: true });
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      const ready = await fetch("http://127.0.0.1:9222/json");
      if (ready.ok) break;
    } catch {}
    await wait(150);
  }
  const targets = await fetch("http://127.0.0.1:9222/json").then(response => response.json());
  const target = targets.find(item => item.type === "page" && item.url.includes("127.0.0.1:3000"));
  if (!target) throw new Error("MarketVoice browser target not found");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const commandId = ++id;
    pending.set(commandId, { resolve, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
  const evaluate = async expression => {
    const result = await command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };

  await command("Runtime.enable");
  await command("Page.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await wait(700);
  const mobile = await evaluate(`(() => {
    const form = document.getElementById("loginForm").getBoundingClientRect();
    return {
      viewportWidth: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      formLeft: Math.round(form.left),
      formRight: Math.round(form.right),
      fitsViewport: form.left >= 0 && form.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth
    };
  })()`);
  await evaluate(`(() => {
    document.getElementById("loginEmail").value = "merchant@marketvoice.local";
    document.getElementById("loginPassword").value = "marketvoice-demo";
    document.getElementById("loginForm").requestSubmit();
  })()`);
  await wait(900);
  const login = await evaluate(`({
    dashboardVisible: document.body.innerText.includes("New voice sale"),
    tokenStored: Boolean(sessionStorage.getItem("mv_auth_token"))
  })`);
  await command("Page.reload", { ignoreCache: true });
  await wait(900);
  const restore = await evaluate(`({
    dashboardVisible: document.body.innerText.includes("New voice sale"),
    signOutVisible: document.getElementById("logoutBtn")?.offsetParent !== null
  })`);
  await evaluate(`document.getElementById("logoutBtn").click()`);
  await wait(300);
  const logout = await evaluate(`({
    loginVisible: document.body.innerText.includes("Welcome back"),
    tokenCleared: !sessionStorage.getItem("mv_auth_token")
  })`);
  socket.close();
  spawnSync("taskkill", ["/pid", String(edge.pid), "/t", "/f"], { stdio: "ignore", windowsHide: true });
  process.stdout.write(JSON.stringify({ mobile, login, restore, logout }, null, 2));
})().catch(error => {
  process.stderr.write(error.stack || error.message);
  process.exitCode = 1;
});
