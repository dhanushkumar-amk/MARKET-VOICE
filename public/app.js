/**
 * MarketVoice AI — Multilingual Voice-First Commerce Client
 */
(function() {
  "use strict";

  // --- Default Initial Seed Data ---
  const DEFAULT_CATALOG = [
    { id: "prod-rice-ponni", name: "Ponni Rice", category: "Grains", unit: "kg", cost: 38, price: 52, marginPercent: 20, stock: 120, icon: "🌾", aliases: ["ponni rice", "ponni", "rice", "arisi", "chawal", "பொன்னி அரிசி", "பொன்னி", "அரிசி", "चावल"] },
    { id: "prod-oil-groundnut", name: "Groundnut Oil", category: "Oils", unit: "litre", cost: 145, price: 185, marginPercent: 18, stock: 45, icon: "🛢️", aliases: ["groundnut oil", "peanut oil", "kadalai ennai", "moongfali tel", "கடலை எண்ணெய்", "मूंगफली का तेल", "వేరుశెనగ నూనె", "ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ", "നിലക്കടല എണ്ണ"] },
    { id: "prod-oil-coconut", name: "Coconut Oil", category: "Oils", unit: "litre", cost: 168, price: 210, marginPercent: 18, stock: 32, icon: "🥥", aliases: ["coconut oil", "thengai ennai", "tengai ennai", "nariyal tel", "தேங்காய் எண்ணெய்", "தெங்காய் எண்ணெய்", "नारियल तेल", "కొబ్బరి నూనె", "ತೆಂಗಿನ ಎಣ್ಣೆ", "വെളിച്ചെണ്ണ", "নারকেল তেল", "નાળિયેર તેલ", "ਨਾਰੀਅਲ ਤੇਲ"] },
    { id: "prod-dal-toor", name: "Toor Dal", category: "Pulses", unit: "kg", cost: 110, price: 145, marginPercent: 20, stock: 60, icon: "🥣", aliases: ["toor dal", "dal", "thuvaram paruppu", "paruppu", "arhar dal", "துவரம் பருப்பு", "பருப்பு", "दाल"] },
    { id: "prod-salt-tata", name: "Tata Salt", category: "Spices & Essentials", unit: "packet", cost: 21, price: 28, marginPercent: 15, stock: 80, icon: "🧂", aliases: ["tata salt", "salt", "uppu", "namak", "டாடா உப்பு", "உப்பு", "नमक"] },
    { id: "prod-atta-ashirvaad", name: "Aashirvaad Atta", category: "Flours", unit: "kg", cost: 210, price: 260, marginPercent: 16, stock: 35, icon: "🌾", aliases: ["aashirvaad atta", "atta", "wheat flour", "godhumai maavu", "maavu", "ஆசீர்வாத் கோதுமை மாவு", "கோதுமை மாவு", "आटा"] },
    { id: "prod-sugar", name: "Refined Sugar", category: "Essentials", unit: "kg", cost: 36, price: 46, marginPercent: 18, stock: 90, icon: "🍬", aliases: ["sugar", "sarkkarai", "cheeni", "சர்க்கரை", "சீனி", "चीनी"] },
    { id: "prod-tea-chakra", name: "Chakra Gold Tea", category: "Beverages", unit: "packet", cost: 85, price: 105, marginPercent: 16, stock: 50, icon: "☕", aliases: ["chakra gold tea", "tea", "chai", "theneer", "chaya", "தேயிலை", "டீத்தூள்", "चाय"] },
    { id: "prod-cardamom", name: "Green Cardamom", category: "Spices", unit: "packet", cost: 75, price: 110, marginPercent: 28, stock: 25, icon: "🌿", aliases: ["cardamom", "elachi", "yelakkai", "elaichi", "ஏலக்காய்", "इलायची"] }
  ];

  const DEFAULT_SETTINGS = {
    businessName: "Sri Murugan Store",
    location: "Chennai · Tamil Nadu",
    upiId: "srimurugan@okaxis",
    defaultMargin: 18,
    primaryLanguage: "ta-IN",
    merchantLanguage: "ta-IN",
    customerLanguage: "hi-IN",
    ttsEnabled: true
  };

  const DEFAULT_ORDERS = [
    { orderId: "MV-782104", date: new Date(Date.now() - 3600000 * 2).toISOString(), items: [{ name: "Ponni Rice", quantity: 5, unitPrice: 52 }, { name: "Tata Salt", quantity: 1, unitPrice: 28 }], subtotal: 288, discount: 0, total: 288, paymentMode: "UPI", customerName: "Sundar Rajan" },
    { orderId: "MV-782103", date: new Date(Date.now() - 3600000 * 5).toISOString(), items: [{ name: "Groundnut Oil", quantity: 2, unitPrice: 185 }], subtotal: 370, discount: 10, total: 360, paymentMode: "UPI", customerName: "Lakshmi Narayanan" },
    { orderId: "MV-782102", date: new Date(Date.now() - 3600000 * 18).toISOString(), items: [{ name: "Toor Dal", quantity: 2, unitPrice: 145 }, { name: "Refined Sugar", quantity: 2, unitPrice: 46 }], subtotal: 382, discount: 0, total: 382, paymentMode: "Cash", customerName: "Murugan Canteen" }
  ];

  const DEFAULT_CREDIT_BOOK = [
    { id: "cr-1", name: "K. Ramesh (Auto Stand)", phone: "9840123456", balance: 650, lastTx: "28 Nov 2026", notes: "Weekly grocery settlement" },
    { id: "cr-2", name: "Priya Sundaram", phone: "9444198765", balance: 1200, lastTx: "29 Nov 2026", notes: "Monthly account" },
    { id: "cr-3", name: "Annapoorna Tea Stall", phone: "9884511223", balance: 2400, lastTx: "30 Nov 2026", notes: "Sugar & Milk supplies" },
    { id: "cr-4", name: "Anitha Karthik", phone: "9790887766", balance: 600, lastTx: "25 Nov 2026", notes: "Provisions" }
  ];

  // --- State Store ---
  const state = {
    inventory: migrateCatalog(loadStorage("mv_inventory", DEFAULT_CATALOG)),
    settings: { ...DEFAULT_SETTINGS, ...loadStorage("mv_settings", DEFAULT_SETTINGS) },
    orders: loadStorage("mv_orders", structuredClone(DEFAULT_ORDERS)),
    creditBook: loadStorage("mv_credit", structuredClone(DEFAULT_CREDIT_BOOK)),
    cart: loadStorage("mv_cart", []),
    discount: loadStorage("mv_discount", 0),
    negotiations: loadStorage("mv_negotiations", []),
    evaluatedOffer: null,
    speakerMode: "customer", // "customer" or "merchant"
    activeRoute: "voice",
    checkoutInFlight: false,
    authenticated: false,
    authUser: null,
    lastAgentRun: null,
    lastConversation: null,
    pendingBillItems: [],
    speechStatus: "idle"
  };

  const LANGUAGES = [
    ["ta-IN", "Tamil", "தமிழ்"], ["hi-IN", "Hindi", "हिन्दी"], ["en-IN", "English", "English"],
    ["te-IN", "Telugu", "తెలుగు"], ["kn-IN", "Kannada", "ಕನ್ನಡ"], ["ml-IN", "Malayalam", "മലയാളം"],
    ["mr-IN", "Marathi", "मराठी"], ["bn-IN", "Bengali", "বাংলা"], ["gu-IN", "Gujarati", "ગુજરાતી"],
    ["pa-IN", "Punjabi", "ਪੰਜਾਬੀ"]
  ];

  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  }

  function migrateCatalog(catalog) {
    const current = (Array.isArray(catalog) ? catalog : DEFAULT_CATALOG).map(item => ({ ...item }));
    const byId = new Map(current.map(item => [item.id, item]));
    for (const seed of DEFAULT_CATALOG) {
      if (byId.has(seed.id) && (seed.id === "prod-oil-groundnut" || seed.id === "prod-oil-coconut")) {
        Object.assign(byId.get(seed.id), { aliases: [...seed.aliases], icon: seed.icon });
      }
    }
    return current;
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn("Storage save failed", e);
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
  }

  const LEGACY_STORAGE_KEYS = ["mv_inventory", "mv_settings", "mv_orders", "mv_credit", "mv_cart", "mv_discount", "mv_negotiations"];
  let stateSync = Promise.resolve();

  function stateSnapshot() {
    return {
      inventory: state.inventory,
      settings: state.settings,
      orders: state.orders,
      creditBook: state.creditBook,
      cart: state.cart,
      discount: state.discount,
      negotiations: state.negotiations
    };
  }

  function setSyncLabel(label) {
    const element = document.querySelector(".sync-pill");
    if (element) {
      element.dataset.state = label === "Save failed" ? "error" : "ok";
      element.innerHTML = `<span class="online-dot"></span> ${escapeHtml(label)}`;
    }
  }

  function syncStateToDatabase() {
    if (!state.authenticated) return stateSync;
    const snapshot = structuredClone(stateSnapshot());
    setSyncLabel("Saving…");
    stateSync = stateSync
      .catch(() => {})
      .then(() => apiPut("/api/state", { state: snapshot }))
      .then(() => setSyncLabel("Saved to SQLite"))
      .catch(error => {
        console.error("SQLite state sync failed", error);
        setSyncLabel("Save failed");
      });
    return stateSync;
  }

  function persist() {
    updateHeader();
    syncStateToDatabase();
  }

  // --- API Helpers ---
  const AUTH_TOKEN_KEY = "mv_auth_token";

  function getAuthToken() {
    return sessionStorage.getItem(AUTH_TOKEN_KEY) || "";
  }

  function clearSession() {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    state.authenticated = false;
    state.authUser = null;
  }

  async function apiRequest(endpoint, options = {}) {
    const token = getAuthToken();
    const res = await fetch(endpoint, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Request failed" }));
      if (res.status === 401 && endpoint !== "/api/auth/login") {
        clearSession();
        renderRoute();
      }
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  }

  function apiGet(endpoint) {
    return apiRequest(endpoint);
  }

  function apiPost(endpoint, body, headers = {}) {
    return apiRequest(endpoint, { method: "POST", headers, body: JSON.stringify(body) });
  }

  function apiPut(endpoint, body, headers = {}) {
    return apiRequest(endpoint, { method: "PUT", headers, body: JSON.stringify(body) });
  }

  async function hydrateState() {
    const result = await apiGet("/api/state");
    const stored = result.state || {};
    if (Object.keys(stored).length) {
      if (Array.isArray(stored.inventory)) state.inventory = migrateCatalog(stored.inventory);
      if (stored.settings && typeof stored.settings === "object") state.settings = { ...DEFAULT_SETTINGS, ...stored.settings };
      if (Array.isArray(stored.orders)) state.orders = stored.orders;
      if (Array.isArray(stored.creditBook)) state.creditBook = stored.creditBook;
      if (Array.isArray(stored.cart)) state.cart = stored.cart;
      if (Number.isFinite(stored.discount)) state.discount = stored.discount;
      if (Array.isArray(stored.negotiations)) state.negotiations = stored.negotiations;
    } else {
      await apiPut("/api/state", { state: stateSnapshot() });
    }
    for (const key of LEGACY_STORAGE_KEYS) localStorage.removeItem(key);
    setSyncLabel("Saved to SQLite");
    updateHeader();
  }

  // --- UI Toast ---
  let toastTimer = null;
  function showToast(message, type = "info") {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.className = "toast show" + (type === "warn" ? " delta warn" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.className = "toast";
    }, 3200);
  }

  // --- Dialog / Modal ---
  const modal = document.getElementById("modal");
  const modalBody = document.getElementById("modalBody");

  function openModal(html) {
    if (!modal || !modalBody) return;
    modalBody.innerHTML = html;
    const heading = modalBody.querySelector("h2");
    if (heading) heading.id = "modalTitle";
    modal.showModal();
  }

  function closeModal() {
    if (modal && modal.open) modal.close();
  }

  if (modal) {
    modal.addEventListener("click", e => {
      if (e.target === modal || e.target.closest("[data-close]")) {
        closeModal();
      }
    });
  }

  // --- Gnani speech recording & playback ---
  let mediaRecorder = null;
  let mediaStream = null;
  let mediaChunks = [];
  let recordingTimer = null;
  let activeAudio = null;

  function speakingLanguage() {
    return state.speakerMode === "merchant" ? state.settings.merchantLanguage : state.settings.customerLanguage;
  }

  function listeningLanguage() {
    return state.speakerMode === "merchant" ? state.settings.customerLanguage : state.settings.merchantLanguage;
  }

  const voiceDialog = document.getElementById("voiceDialog");
  const finishVoice = document.getElementById("finishVoice");
  let recordingAttempt = 0;

  function cancelVoice() {
    recordingAttempt++;
    clearTimeout(recordingTimer);
    if (mediaRecorder?.state === "recording") {
      mediaRecorder.onstop = null;
      mediaRecorder.stop();
    }
    mediaStream?.getTracks().forEach(track => track.stop());
    state.speechStatus = "idle";
    voiceDialog.close();
    updateMicUI(false);
  }

  document.getElementById("cancelVoice").onclick = cancelVoice;
  voiceDialog.oncancel = event => { event.preventDefault(); cancelVoice(); };
  finishVoice.onclick = () => toggleSpeech();

  async function toggleSpeech() {
    if (state.speechStatus === "listening" && mediaRecorder?.state === "recording") {
      state.speechStatus = "processing";
      mediaRecorder.stop();
      return;
    }
    if (state.speechStatus !== "idle") return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      showToast("Microphone recording is unavailable. Type the message below.", "warn");
      return;
    }
    const attempt = ++recordingAttempt;
    finishVoice.disabled = true;
    document.getElementById("voiceTitle").textContent = languageName(speakingLanguage());
    document.getElementById("voiceHint").textContent = "Waiting for microphone…";
    voiceDialog.showModal();
    state.speechStatus = "requesting";
    try {
      if (activeAudio) { activeAudio.pause(); activeAudio = null; }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (attempt !== recordingAttempt) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      mediaStream = stream;
      mediaChunks = [];
      mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorder.ondataavailable = event => { if (event.data.size) mediaChunks.push(event.data); };
      mediaRecorder.onstop = processRecording;
      mediaRecorder.start();
      state.speechStatus = "listening";
      finishVoice.disabled = false;
      finishVoice.focus();
      document.getElementById("voiceHint").textContent = "Listening · Tap to finish";
      updateMicUI(true);
      recordingTimer = setTimeout(() => { if (mediaRecorder?.state === "recording") mediaRecorder.stop(); }, 20000);
    } catch (error) {
      if (attempt !== recordingAttempt) return;
      voiceDialog.close();
      state.speechStatus = "idle";
      mediaStream?.getTracks().forEach(track => track.stop());
      showToast(`Microphone unavailable: ${error.message}`, "warn");
    }
  }

  async function processRecording() {
    voiceDialog.close();
    clearTimeout(recordingTimer);
    state.speechStatus = "processing";
    updateMicUI(false, "Converting speech with Gnani…");
    mediaStream?.getTracks().forEach(track => track.stop());
    try {
      const recorded = new Blob(mediaChunks, { type: mediaRecorder?.mimeType || "audio/webm" });
      const wav = await convertBlobToWav(recorded);
      const response = await fetch(`/api/speech/transcribe?language=${encodeURIComponent(speakingLanguage())}`, {
        method: "POST",
        headers: { "Content-Type": "audio/wav", Authorization: `Bearer ${getAuthToken()}` },
        body: wav
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Speech transcription failed");
      await handleVoiceTranscript(result.transcript, { speechProvider: "Gnani", detectedLanguage: result.detectedLanguageCode });
    } catch (error) {
      showToast(error.message, "warn");
    } finally {
      state.speechStatus = "idle";
      updateMicUI(false);
    }
  }

  async function convertBlobToWav(blob) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContextClass();
    try {
      const decoded = await context.decodeAudioData(await blob.arrayBuffer());
      const samples = decoded.getChannelData(0);
      const buffer = new ArrayBuffer(44 + samples.length * 2);
      const view = new DataView(buffer);
      const write = (offset, value) => [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
      write(0, "RIFF"); view.setUint32(4, 36 + samples.length * 2, true); write(8, "WAVE"); write(12, "fmt ");
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, decoded.sampleRate, true); view.setUint32(28, decoded.sampleRate * 2, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true); write(36, "data"); view.setUint32(40, samples.length * 2, true);
      let offset = 44;
      for (const sample of samples) {
        const clamped = Math.max(-1, Math.min(1, sample));
        view.setInt16(offset, clamped < 0 ? clamped * 32768 : clamped * 32767, true);
        offset += 2;
      }
      return new Blob([buffer], { type: "audio/wav" });
    } finally {
      context.close();
    }
  }

  function updateMicUI(listening, customLabel = "") {
    const micBtn = document.getElementById(state.speakerMode === "merchant" ? "merchantMicBtn" : "customerMicBtn");
    const micLabel = document.getElementById("micLabel");
    document.querySelectorAll(".speaker-card").forEach(button => button.classList.remove("listening"));
    if (micBtn) {
      micBtn.classList.toggle("listening", listening);
    }
    if (micLabel) {
      micLabel.textContent = customLabel || (listening ? "Listening… tap again when finished" : "Tap to speak");
    }
  }

  async function speak(text, languageCode = listeningLanguage()) {
    if (!state.settings.ttsEnabled || !text) return;
    const tamilVoices = languageCode === "ta-IN" ? (window.speechSynthesis?.getVoices() || [])
      .filter(voice => /^ta(?:[-_]|$)/i.test(voice.lang)) : [];
    const preferred = tamilVoices.find(voice => voice.name === state.settings.tamilVoice)
      || tamilVoices.find(voice => /natural|neural|premium/i.test(voice.name)) || tamilVoices[0];
    if (preferred && state.settings.tamilVoice !== "provider") {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = preferred;
      utterance.lang = preferred.lang;
      utterance.rate = 0.92;
      window.speechSynthesis.cancel();
      const played = await new Promise(resolve => {
        utterance.onend = () => resolve(true);
        utterance.onerror = event => resolve(["interrupted", "canceled"].includes(event.error));
        window.speechSynthesis.speak(utterance);
      });
      if (played) return;
    }
    try {
      const response = await fetch("/api/speech/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getAuthToken()}` },
        body: JSON.stringify({ text, languageCode })
      });
      if (!response.ok) throw new Error((await response.json()).error || "Voice playback failed");
      const url = URL.createObjectURL(await response.blob());
      activeAudio = new Audio(url);
      activeAudio.onended = () => { URL.revokeObjectURL(url); activeAudio = null; };
      try {
        await activeAudio.play();
      } catch (error) {
        URL.revokeObjectURL(url);
        activeAudio = null;
        throw error;
      }
    } catch (error) {
      if (languageCode !== "ta-IN" && window.speechSynthesis && window.SpeechSynthesisUtterance) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = languageCode;
        utterance.onerror = event => {
          if (!["canceled", "interrupted"].includes(event.error)) showToast("Playback unavailable. Check the device voice for this language.", "warn");
        };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
        return;
      }
      showToast("Playback unavailable on this device. The translation is shown below.", "warn");
    }
  }

  // --- Voice Intent Handler ---
  async function handleVoiceTranscript(rawText, meta = {}) {
    const previousStatus = state.speechStatus;
    state.speechStatus = "processing";
    try {
      state.pendingBillItems = [];
      state.lastAgentRun = null;
      document.getElementById("confirmDetectedBtn")?.setAttribute("disabled", "");
      updateMicUI(false, "Processing request…");
      const sourceLanguage = speakingLanguage();
      const targetLanguage = listeningLanguage();
      const [translation, parsed] = await Promise.all([
        apiPost("/api/translate", { text: rawText, sourceLanguage, targetLanguage })
          .catch(error => ({ error: error.message })),
        apiPost("/api/agent/run", {
          message: rawText,
          catalog: state.inventory,
          cart: state.cart,
          speakerMode: state.speakerMode,
          creditTotal: state.creditBook.reduce((sum, account) => sum + account.balance, 0),
          creditAccounts: state.creditBook.length
        })
      ]);
      state.lastAgentRun = parsed;
      state.lastConversation = {
        original: rawText,
        translation: translation.translation,
        translationError: translation.error,
        sourceLanguage,
        targetLanguage,
        speakerMode: state.speakerMode,
        speechProvider: meta.speechProvider || "Typed"
      };
      processIntent(parsed, rawText);
      renderConversationResult();
      speak(translation.translation, targetLanguage);
    } catch (e) {
      console.warn("Conversation processing failed", e);
      state.lastConversation = { original: rawText, translationError: e.message, sourceLanguage: speakingLanguage(), targetLanguage: listeningLanguage(), speakerMode: state.speakerMode };
      renderConversationResult();
      showToast(e.message, "warn");
    } finally {
      state.speechStatus = previousStatus;
      updateMicUI(false);
    }
  }

  function processIntent(parsed, rawText) {
    if (parsed.intent === "ADD_ITEM") {
      state.pendingBillItems = parsed.items;
      showToast("Product detected. Review before adding to the bill.");
    } else if (parsed.intent === "NEGOTIATE") {
      handleNegotiationOffer(parsed.product, parsed.offerPrice);
    } else if (parsed.intent === "REMOVE_ITEM") {
      removeItemFromCart(parsed.product.id);
      const msg = `Removed ${parsed.product.name} from the bill`;
      showToast(msg);
      speak(msg);
      persist();
      renderVoiceCart();
    } else if (parsed.intent === "CLEAR_CART") {
      state.cart = [];
      state.discount = 0;
      state.evaluatedOffer = null;
      showToast("Bill cleared");
      persist();
      renderVoiceCart();
    } else if (parsed.intent === "APPLY_DISCOUNT") {
      state.discount = Math.max(0, parsed.amount);
      const msg = `Applied discount of ₹${state.discount}`;
      showToast(msg);
      speak(msg);
      persist();
      renderVoiceCart();
    } else if (parsed.intent === "CHECKOUT") {
      initiateCheckout(parsed.method || "UPI");
    } else if (parsed.intent === "INVENTORY_QUERY" || parsed.intent === "CREDIT_SUMMARY") {
      showToast(parsed.reply);
    } else {
      state.pendingBillItems = [];
      showToast(parsed.reply || `I could not match "${rawText}" safely.`, "warn");
    }
  }

  function renderConversationResult() {
    const panel = document.getElementById("conversationResult");
    const turn = state.lastConversation;
    if (!panel || !turn) return;
    const pending = state.pendingBillItems || [];
    panel.innerHTML = `
      <div class="turn-heading"><span>${turn.speakerMode === "customer" ? "Customer said" : "Merchant said"}</span><small>${escapeHtml(languageName(turn.sourceLanguage))} · ${escapeHtml(turn.speechProvider || "Typed")}</small></div>
      <p class="turn-original">${escapeHtml(turn.original)}</p>
      <div class="translation-block"><span>Translation for ${turn.speakerMode === "customer" ? "merchant" : "customer"}</span><strong>${escapeHtml(turn.translation || turn.translationError || "Translation unavailable")}</strong>${turn.translation && state.settings.ttsEnabled ? '<button id="replayTranslation" class="icon-btn" aria-label="Replay translated audio">▶</button>' : ""}</div>
      ${(state.lastAgentRun?.unresolved || []).map((line, index) => `<label class="clarify-product">Which inventory item matches “${escapeHtml(line.text)}”?
        <select data-clarify="${index}"><option value="">Choose product</option>${state.inventory.filter(p => line.unit === "unit" || p.unit === line.unit).map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join("")}</select></label>`).join("")}
      ${pending.length ? `<div class="detected-items"><div><span>Items to add</span><ul class="review-items">${pending.map(item => `<li><strong>${escapeHtml(item.product.name)}</strong><small>${item.quantity} ${escapeHtml(item.unit)}</small></li>`).join("")}</ul></div><button id="confirmDetectedBtn" class="btn primary">Confirm & add</button></div>` : state.lastAgentRun?.intent === "UNKNOWN" ? `<div class="clarify-note"><strong>Needs clarification</strong><span>${escapeHtml(state.lastAgentRun.reply)}</span></div>` : ""}
    `;
    panel.querySelectorAll("[data-clarify]").forEach(select => {
      select.onchange = () => {
        const product = state.inventory.find(item => item.id === select.value);
        if (!product) return;
        const [line] = state.lastAgentRun.unresolved.splice(Number(select.dataset.clarify), 1);
        state.pendingBillItems.push({ product, quantity: line.quantity, unit: product.unit });
        renderConversationResult();
      };
    });
    document.getElementById("replayTranslation")?.addEventListener("click", () => speak(turn.translation, turn.targetLanguage));
    document.getElementById("confirmDetectedBtn")?.addEventListener("click", () => {
      const added = [...state.pendingBillItems];
      added.forEach(item => addItemToCart(item.product.id, item.quantity));
      state.pendingBillItems = [];
      renderConversationResult();
      renderVoiceCart();
      const billLink = document.getElementById("counterBillLink");
      if (billLink) billLink.hidden = !state.cart.length;
      showToast(`${added.length} item${added.length === 1 ? "" : "s"} added to the bill`);
    });
  }

  function languageName(code) {
    const language = LANGUAGES.find(item => item[0] === code);
    return language ? `${language[1]} (${language[2]})` : code;
  }

  function fallbackParse(text) {
    const lower = text.toLowerCase();
    const prod = state.inventory.find(p => lower.includes(p.name.toLowerCase()));
    if (prod) {
      addItemToCart(prod.id, 1);
      showToast(`Added 1 ${prod.unit} ${prod.name}`);
      renderVoiceCart();
    } else {
      showToast(`Command not recognized: "${text}"`, "warn");
    }
  }

  async function handleNegotiationOffer(product, proposedPrice) {
    try {
      const res = await apiPost("/api/negotiate", {
        cost: product.cost,
        listedPrice: product.price,
        marginPercent: product.marginPercent || state.settings.defaultMargin,
        offer: proposedPrice
      });
      state.evaluatedOffer = { ...res, product };
      renderVoiceCart();

      if (res.accepted) {
        const msg = `Offer ₹${proposedPrice} for ${product.name} is within policy. Merchant approval is still required.`;
        showToast(msg);
        speak(msg);
      } else {
        const msg = `Customer offer ₹${proposedPrice} is outside policy. Suggested counter-offer: ₹${res.counterOffer}.`;
        showToast(msg, "warn");
        speak(`Below margin floor. Counter offer is ${res.counterOffer} rupees.`);
      }
    } catch (e) {
      showToast("Negotiation calculation failed: " + e.message, "warn");
    }
  }

  // --- Cart Calculations ---
  function addItemToCart(productId, quantity = 1, customPrice = null) {
    const product = state.inventory.find(p => p.id === productId);
    if (!product) return;

    const unitPrice = customPrice !== null ? customPrice : product.price;
    const existing = state.cart.find(c => c.productId === productId);

    if (existing) {
      existing.quantity = Math.round((existing.quantity + quantity) * 100) / 100;
      existing.unitPrice = unitPrice;
      existing.cost = product.cost;
      existing.marginPercent = product.marginPercent || state.settings.defaultMargin;
      existing.lineTotal = Math.round(existing.quantity * unitPrice * 100) / 100;
    } else {
      state.cart.push({
        productId: product.id,
        name: product.name,
        unit: product.unit,
        unitPrice,
        cost: product.cost,
        marginPercent: product.marginPercent || state.settings.defaultMargin,
        quantity,
        lineTotal: Math.round(quantity * unitPrice * 100) / 100
      });
    }
    persist();
  }

  function updateItemQuantity(productId, delta) {
    const existing = state.cart.find(c => c.productId === productId);
    if (!existing) return;
    const quantity = Math.round((existing.quantity + delta) * 100) / 100;
    const product = state.inventory.find(item => item.id === productId);
    if (delta > 0 && quantity > (product?.stock ?? 0)) {
      showToast("There is no more stock available for this item.", "warn");
      return;
    }
    existing.quantity = quantity;
    if (existing.quantity <= 0) {
      state.cart = state.cart.filter(c => c.productId !== productId);
    } else {
      existing.lineTotal = Math.round(existing.quantity * existing.unitPrice * 100) / 100;
    }
    persist();
    renderVoiceCart();
  }

  function removeItemFromCart(productId) {
    state.cart = state.cart.filter(c => c.productId !== productId);
    persist();
    renderVoiceCart();
  }

  function applyNegotiatedPrice(product, price) {
    const existing = state.cart.find(item => item.productId === product.id);
    if (!existing) {
      addItemToCart(product.id, 1, price);
      return;
    }
    existing.unitPrice = price;
    existing.cost = product.cost;
    existing.marginPercent = product.marginPercent || state.settings.defaultMargin;
    existing.lineTotal = Math.round(existing.quantity * price * 100) / 100;
    persist();
  }

  function getCartTotals() {
    const subtotal = Math.round(state.cart.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
    const safeDiscount = Math.min(state.discount, subtotal);
    const total = Math.round((subtotal - safeDiscount) * 100) / 100;
    return { subtotal, discount: safeDiscount, total };
  }

  // --- Checkout Flow ---
  async function initiateCheckout(paymentMode = "UPI", approved = false) {
    if (!state.cart.length) {
      showToast("Cannot checkout an empty cart", "warn");
      return;
    }

    if (!approved) {
      const totals = getCartTotals();
      const itemSummary = state.cart.map(item => `${item.quantity} ${escapeHtml(item.unit)} ${escapeHtml(item.name)}`).join(", ");
      openModal(`
        <h2>Merchant confirmation</h2>
        <p class="notice">Review this sale before inventory is deducted. This approval applies to the current cart only.</p>
        <div class="confirm-summary"><strong>${itemSummary}</strong><span>₹${totals.total.toFixed(2)} · ${paymentMode}</span></div>
        <div class="form-actions">
          <button class="btn secondary" data-close>Go back</button>
          <button class="btn primary" id="confirmCheckoutBtn">Confirm sale</button>
        </div>
      `);
      document.getElementById("confirmCheckoutBtn")?.addEventListener("click", () => initiateCheckout(paymentMode, true));
      return;
    }

    if (state.checkoutInFlight) return;
    state.checkoutInFlight = true;
    const confirmButton = document.getElementById("confirmCheckoutBtn");
    if (confirmButton) {
      confirmButton.disabled = true;
      confirmButton.textContent = "Processing…";
    }

    const idempotencyKey = "MV-CHECKOUT-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);

    try {
      // 1. Process Checkout atomically via backend
      const checkoutRes = await apiPost("/api/checkout", {
        cart: state.cart,
        inventory: state.inventory,
        discount: state.discount,
        idempotencyKey
      });

      // 2. Generate UPI URI if UPI mode
      let upiUri = "";
      if (paymentMode === "UPI") {
        const upiRes = await apiPost("/api/upi", {
          upiId: state.settings.upiId,
          businessName: state.settings.businessName,
          amount: checkoutRes.bill.total,
          orderId: checkoutRes.orderId
        });
        upiUri = upiRes.uri;
      }

      // Record order
      const completedOrder = {
        orderId: checkoutRes.orderId,
        date: new Date().toISOString(),
        items: [...state.cart],
        subtotal: checkoutRes.bill.subtotal,
        discount: checkoutRes.bill.discount,
        total: checkoutRes.bill.total,
        paymentMode,
        paymentStatus: paymentMode === "UPI" ? "PENDING" : "CONFIRMED",
        upiUri,
        customerName: "Counter Sale"
      };

      state.inventory = checkoutRes.inventory;
      state.orders.unshift(completedOrder);

      // Reset cart
      state.cart = [];
      state.discount = 0;
      state.evaluatedOffer = null;
      persist();

      // Show receipt modal
      showReceiptModal(completedOrder);
      showToast(`Order ${completedOrder.orderId} placed successfully!`);
      speak(`Order complete. Total amount ${completedOrder.total} rupees.`);
      renderVoiceCart();
    } catch (err) {
      showToast(`Checkout failed: ${err.message}`, "warn");
    } finally {
      state.checkoutInFlight = false;
      if (confirmButton) {
        confirmButton.disabled = false;
        confirmButton.textContent = "Confirm sale";
      }
    }
  }

  function initiateKhataCheckout() {
    if (!state.cart.length) {
      showToast("Cart is empty", "warn");
      return;
    }
    const { total } = getCartTotals();

    const options = state.creditBook.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.phone)}) - Bal: ₹${c.balance}</option>`).join("");

    const html = `
      <h2>Add Sale to Customer Khata</h2>
      <p style="color:var(--muted);font-size:0.88rem;">Select customer to charge credit of <strong>₹${total}</strong></p>
      <form id="khataCheckoutForm">
        <div class="field full" style="margin-bottom:14px;">
          <label for="khataCustomerSelect">Select Customer Account</label>
          <select id="khataCustomerSelect" required>
            ${options}
          </select>
        </div>
        <div class="form-actions">
          <button type="button" class="btn secondary" data-close>Cancel</button>
          <button type="submit" class="btn primary">Confirm Khata Debit</button>
        </div>
      </form>
    `;

    openModal(html);

    const form = document.getElementById("khataCheckoutForm");
    if (form) {
      form.addEventListener("submit", async e => {
        e.preventDefault();
        const customerId = document.getElementById("khataCustomerSelect").value;
        const customer = state.creditBook.find(c => c.id === customerId);
        if (!customer || state.checkoutInFlight) return;
        state.checkoutInFlight = true;
        const submit = form.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
          const idempotencyKey = "MV-KHATA-" + Date.now();
          const checkoutRes = await apiPost("/api/checkout", {
            cart: state.cart,
            inventory: state.inventory,
            discount: state.discount,
            idempotencyKey
          });

          state.inventory = checkoutRes.inventory;
          customer.balance = Math.round((customer.balance + checkoutRes.bill.total) * 100) / 100;
          customer.lastTx = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

          const completedOrder = {
            orderId: checkoutRes.orderId,
            date: new Date().toISOString(),
            items: [...state.cart],
            subtotal: checkoutRes.bill.subtotal,
            discount: checkoutRes.bill.discount,
            total: checkoutRes.bill.total,
            paymentMode: "Khata",
            paymentStatus: "DUE",
            customerName: customer.name
          };

          state.orders.unshift(completedOrder);

          state.cart = [];
          state.discount = 0;
          state.evaluatedOffer = null;
          persist();
          showReceiptModal(completedOrder);
          showToast(`₹${checkoutRes.bill.total} added to ${customer.name}'s Khata account.`);
          speak(`Added ${total} rupees to ${customer.name}'s credit book.`);
          renderVoiceCart();
        } catch (err) {
          showToast(err.message, "warn");
        } finally {
          state.checkoutInFlight = false;
          submit.disabled = false;
        }
      });
    }
  }

  function showReceiptModal(order) {
    const linesHtml = order.items.map(it => `
      <div class="receipt-line">
        <span>${escapeHtml(it.name)} × ${it.quantity}</span>
        <strong>₹${Number(it.lineTotal ?? (it.unitPrice * it.quantity)).toFixed(2)}</strong>
      </div>
    `).join("");

    const isUpi = order.paymentMode === "UPI" && order.upiUri?.startsWith("upi://pay?");

    const qrSection = isUpi ? `
      <div class="payment-pending"><span>UPI payment request</span><strong>${order.paymentStatus === "CONFIRMED" ? "Manually confirmed" : "Pending manual confirmation"}</strong></div>
      <p style="font-size:0.75rem;color:var(--muted);margin:6px 0 12px;">Opening a UPI app does not verify that payment was received.</p>
      <div style="display:flex;gap:8px;justify-content:center;margin-bottom:15px;">
        <button id="copyUpiBtn" class="btn secondary" style="font-size:0.78rem;">Copy UPI Link</button>
        <a href="${escapeHtml(order.upiUri)}" class="btn orange" style="font-size:0.78rem;">Open in UPI App</a>
      </div>
      ${order.paymentStatus !== "CONFIRMED" ? `<button id="confirmUpiPaidBtn" class="btn primary">Merchant: mark payment received</button>` : `<span class="badge">Payment manually confirmed</span>`}
    ` : `
      <div style="margin:20px 0;padding:12px;background:var(--mint);border-radius:10px;color:var(--green);font-weight:700;">
        ${order.paymentStatus === "DUE" ? "Credit due" : `Paid via ${escapeHtml(order.paymentMode)}`} · ₹${Number(order.total).toFixed(2)}
      </div>
    `;

    const html = `
      <div class="receipt">
        <div class="receipt-head">
          <h2 style="margin:0 0 4px;">${escapeHtml(state.settings.businessName)}</h2>
          <small style="color:var(--muted);">${escapeHtml(state.settings.location)}</small><br>
          <small style="color:var(--muted);">Order #${order.orderId} · ${new Date(order.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
        </div>
        <div class="receipt-lines">
          ${linesHtml}
          ${order.discount > 0 ? `
            <div class="receipt-line" style="color:var(--green);font-weight:600;">
              <span>Discount</span>
              <span>-₹${order.discount}</span>
            </div>
          ` : ""}
        </div>
        <div class="receipt-total">₹${Number(order.total).toFixed(2)}</div>
        ${qrSection}
        <div class="form-actions" style="justify-content:center;">
          <button class="btn secondary" data-close>Close</button>
          <button class="btn primary" id="printReceiptBtn">Print receipt</button>
        </div>
      </div>
    `;

    openModal(html);

    const copyBtn = document.getElementById("copyUpiBtn");
    if (copyBtn && order.upiUri) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(order.upiUri).then(() => showToast("UPI Payment link copied!"));
      });
    }

    document.getElementById("confirmUpiPaidBtn")?.addEventListener("click", () => {
      order.paymentStatus = "CONFIRMED";
      persist();
      showToast("UPI payment marked as manually confirmed");
      showReceiptModal(order);
    });

    const printBtn = document.getElementById("printReceiptBtn");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        window.print();
      });
    }
  }

  // --- Header & Navigation ---
  function updateHeader() {
    const titleEl = document.getElementById("headerBusiness");
    if (titleEl) titleEl.textContent = state.settings.businessName;
    document.getElementById("headerLocation").textContent = state.settings.location;
  }

  function updateNav(route) {
    state.activeRoute = route;
    document.querySelectorAll("#nav a, .mobile-nav a").forEach(link => {
      const active = link.dataset.route === route;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  // --- Views Rendering ---
  const appContainer = document.getElementById("app");

  function renderRoute() {
    if (!state.authenticated) {
      document.body.classList.add("auth-screen");
      renderLogin();
      return;
    }
    document.body.classList.remove("auth-screen");
    const hash = window.location.hash.slice(2) || "voice";
    const requested = hash.split("?")[0];
    const route = ["sale", "inventory", "orders", "credit", "settings"].includes(requested) ? requested : "voice";
    updateNav(route);

    if (route === "voice") renderCounter();
    else if (route === "sale") renderVoiceSale();
    else if (route === "inventory") renderInventory();
    else if (route === "orders") renderOrders();
    else if (route === "credit") renderCreditBook();
    else if (route === "settings") renderSettings();
  }

  function renderLogin() {
    appContainer.innerHTML = `
      <div class="login-layout">
        <section class="login-brand-panel" aria-label="MarketVoice">
          <div class="login-brand"><span class="brand-mark"><svg aria-hidden="true"><use href="#i-logo"/></svg></span>MarketVoice</div>
          <div class="login-message"><h1>One counter.<br>Many languages.</h1><p>Take orders, manage stock, and track customer credit.</p></div>
        </section>
        <section class="login-form-panel">
          <form id="loginForm" class="login-card">
            <h2>Sign in</h2>
            <p>Sign in to open your store counter.</p>
            <div class="field login-field"><label for="loginEmail">Email</label><input id="loginEmail" type="email" autocomplete="username" value="merchant@marketvoice.local" required></div>
            <div class="field login-field"><label for="loginPassword">Password</label><input id="loginPassword" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
            <p id="offlineNotice" class="offline-notice" role="status" hidden>The app is offline. Reconnect to sign in or continue your session.</p>
            <div id="loginError" class="login-error" role="alert" hidden></div>
            <button id="loginSubmit" class="btn primary login-submit" type="submit">Sign in <span>→</span></button>
            <button id="fillDemoLogin" class="text-btn demo-login" type="button">Fill demo credentials</button>
          </form>
        </section>
      </div>
    `;

    document.getElementById("fillDemoLogin").addEventListener("click", () => {
      document.getElementById("loginEmail").value = "merchant@marketvoice.local";
      document.getElementById("loginPassword").value = "marketvoice-demo";
      document.getElementById("loginSubmit").focus();
    });
    const form = document.getElementById("loginForm");
    updateConnectivity();
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const button = document.getElementById("loginSubmit");
      const error = document.getElementById("loginError");
      button.disabled = true;
      button.textContent = "Signing in…";
      error.hidden = true;
      try {
        const result = await apiPost("/api/auth/login", {
          email: document.getElementById("loginEmail").value.trim(),
          password: document.getElementById("loginPassword").value
        });
        sessionStorage.setItem(AUTH_TOKEN_KEY, result.token);
        state.authenticated = true;
        state.authUser = result.user;
        await hydrateState();
        window.location.hash = "#/voice";
        updateHeader();
        renderRoute();

      } catch (loginError) {
        error.textContent = loginError.message;
        error.hidden = false;
        button.disabled = false;
        button.innerHTML = "Sign in <span>→</span>";
      }
    });
  }

  function renderCounter() {
    const options = selected => LANGUAGES.map(([code, english, native]) =>
      `<option value="${code}" ${code === selected ? "selected" : ""}>${english === native ? english : english + " · " + native}</option>`
    ).join("");
    appContainer.innerHTML = `
      <section class="simple-counter" aria-label="Sales counter">
        <div class="counter-languages">
          <label>Seller language<select id="merchantLanguage">${options(state.settings.merchantLanguage)}</select></label>
          <label>Customer language<select id="customerLanguage">${options(state.settings.customerLanguage)}</select></label>
        </div>
        <button id="merchantMicBtn" class="seller-mic speaker-card" aria-label="Record seller" type="button">
          <svg aria-hidden="true"><use href="#i-counter"/></svg>
        </button>
        <p id="micLabel" role="status" aria-live="polite"></p>
        <div id="conversationResult" aria-live="polite"></div>
        <a id="counterBillLink" class="btn secondary" href="#/sale" hidden>Review bill</a>
      </section>`;
    document.getElementById("counterBillLink").hidden = !state.cart.length;
    if (state.lastConversation) renderConversationResult();
    for (const key of ["merchantLanguage", "customerLanguage"]) {
      document.getElementById(key).onchange = event => {
        state.settings[key] = event.target.value;
        if (key === "merchantLanguage") state.settings.primaryLanguage = event.target.value;
        persist();
      };
    }
    document.getElementById("merchantMicBtn").onclick = () => {
      if (state.speechStatus === "idle") state.speakerMode = "merchant";
      toggleSpeech();
    };
  }

  // 2. VOICE SALE
  function renderVoiceSale() {
    const languageOptions = selected => LANGUAGES.map(([code, english, native]) => `<option value="${code}" ${code === selected ? "selected" : ""}>${english} · ${native}</option>`).join("");
    appContainer.innerHTML = `
      <div class="page-head counter-head">
        <div><h1>Sales counter</h1><p>Take an order and prepare the bill.</p></div>
        <div class="counter-actions">
          <button id="browseProductsBtn" class="btn primary"><svg aria-hidden="true"><use href="#i-plus"/></svg>Add product</button>
          <button id="viewBillBtn" class="btn secondary" type="button">View bill</button>
        </div>
      </div>
      <div class="voice-layout">
        <section class="voice-stage card" aria-labelledby="conversationHeading">
          <div class="work-heading"><span class="heading-icon"><svg aria-hidden="true"><use href="#i-counter"/></svg></span><h2 id="conversationHeading">Conversation</h2></div>
          <div class="language-pair">
            <label><span>Customer language</span><select id="customerLanguage">${languageOptions(state.settings.customerLanguage)}</select></label>
            <svg class="language-bridge" aria-hidden="true"><use href="#i-swap"/></svg>
            <label><span>Store language</span><select id="merchantLanguage">${languageOptions(state.settings.merchantLanguage)}</select></label>
          </div>
          <div class="speaker-controls" aria-label="Choose who is speaking">
            <button id="customerMicBtn" class="speaker-card"><svg aria-hidden="true"><use href="#i-counter"/></svg><span><strong>Record customer</strong><small>${escapeHtml(languageName(state.settings.customerLanguage))}</small></span></button>
            <button id="merchantMicBtn" class="speaker-card"><svg aria-hidden="true"><use href="#i-counter"/></svg><span><strong>Record reply</strong><small>${escapeHtml(languageName(state.settings.merchantLanguage))}</small></span></button>
          </div>
          <p id="micLabel" class="speech-status" role="status">Select a microphone to start recording.</p>
          <form id="typedCommandForm" class="typed-command">
            <label for="typedCommand">Or type a customer request</label>
            <div><input id="typedCommand" autocomplete="off" placeholder="e.g. 2 kg Ponni Rice" required><button class="btn primary" type="submit">Translate</button></div>
          </form>
          <div id="conversationResult" class="conversation-result" aria-live="polite">
            <div class="conversation-empty"><strong>Transcript &amp; translation</strong><p>Recorded and typed requests appear here for review.</p></div>
          </div>
          <details class="demo-phrases">
            <summary>Try a sample request</summary>
            <div class="quick-chips">
              <button data-role="customer" data-language="hi-IN" data-chip="मुझे दो किलो पोन्नी चावल चाहिए">Hindi · 2 kg rice</button>
              <button data-role="customer" data-language="ta-IN" data-chip="ஒரு லிட்டர் தேங்காய் எண்ணெய்">Tamil · 1 L coconut oil</button>
              <button data-role="customer" data-language="en-IN" data-chip="Can you give Ponni Rice for 45 rupees?">English · negotiate rice</button>
            </div>
          </details>
        </section>
        <section class="card cart-panel" aria-labelledby="billHeading" tabindex="-1">
          <div class="work-heading">
            <span class="heading-icon"><svg aria-hidden="true"><use href="#i-orders"/></svg></span>
            <div><h2 id="billHeading">Current bill</h2><small id="cartCountBadge"></small></div>
            <button id="clearCartBtn" class="text-btn">Clear</button>
          </div>
          <div id="cartList" class="cart-list"></div>
          <div id="negotiationArea"></div>
          <div class="bill-summary">
            <div id="cartTotals" class="cart-totals" aria-live="polite"></div>
            <div class="bill-actions">
              <button id="payCashBtn" class="btn primary">Complete cash sale</button>
              <div><button id="payUpiBtn" class="btn secondary">UPI request</button><button id="payKhataBtn" class="btn secondary">Credit sale</button></div>
            </div>
          </div>
        </section>
      </div>
    `;

    document.getElementById("browseProductsBtn").addEventListener("click", showProductPicker);
    document.getElementById("viewBillBtn").addEventListener("click", () => {
      document.querySelector(".cart-panel").focus();
    });

    const useSpeaker = role => {
      if (state.speechStatus === "idle") state.speakerMode = role;
      toggleSpeech();
    };
    document.getElementById("customerMicBtn")?.addEventListener("click", () => useSpeaker("customer"));
    document.getElementById("merchantMicBtn")?.addEventListener("click", () => useSpeaker("merchant"));

    document.getElementById("merchantLanguage")?.addEventListener("change", event => {
      state.settings.merchantLanguage = event.target.value;
      state.settings.primaryLanguage = event.target.value;
      persist();
      renderVoiceSale();
    });
    document.getElementById("customerLanguage")?.addEventListener("change", event => {
      state.settings.customerLanguage = event.target.value;
      persist();
      renderVoiceSale();
    });

    const clearCartBtn = document.getElementById("clearCartBtn");
    if (clearCartBtn) clearCartBtn.addEventListener("click", () => {
      state.cart = [];
      state.discount = 0;
      state.evaluatedOffer = null;
      persist();
      renderVoiceCart();
    });

    document.querySelectorAll(".quick-chips button").forEach(btn => {
      btn.addEventListener("click", () => {
        if (state.speechStatus !== "idle") return;
        state.speakerMode = btn.dataset.role || "customer";
        if (btn.dataset.language && state.speakerMode === "customer") {
          state.settings.customerLanguage = btn.dataset.language;
          const selector = document.getElementById("customerLanguage");
          if (selector) selector.value = btn.dataset.language;
        }
        const text = btn.dataset.chip;
        handleVoiceTranscript(text, { speechProvider: "Demo phrase" });
      });
    });

    document.getElementById("typedCommandForm")?.addEventListener("submit", event => {
      event.preventDefault();
      const input = document.getElementById("typedCommand");
      const text = input.value.trim();
      if (!text || state.speechStatus !== "idle") return;
      state.speakerMode = "customer";
      handleVoiceTranscript(text, { speechProvider: "Typed" });
      input.value = "";
    });

    // Checkout buttons
    const payUpiBtn = document.getElementById("payUpiBtn");
    if (payUpiBtn) payUpiBtn.addEventListener("click", () => initiateCheckout("UPI"));

    const payCashBtn = document.getElementById("payCashBtn");
    if (payCashBtn) payCashBtn.addEventListener("click", () => initiateCheckout("Cash"));

    const payKhataBtn = document.getElementById("payKhataBtn");
    if (payKhataBtn) payKhataBtn.addEventListener("click", initiateKhataCheckout);

    renderVoiceCart();
    if (state.lastConversation) renderConversationResult();
  }

  function showProductPicker() {
    openModal(`
      <h2>Add to bill</h2>
      <label class="field">Search products<input id="productPickerSearch" type="search" placeholder="Product name or alias" autofocus></label>
      <div id="productPickerList" class="product-picker"></div>
    `);
    const search = document.getElementById("productPickerSearch");
    const list = document.getElementById("productPickerList");
    const render = () => {
      const query = search.value.trim().toLowerCase();
      const products = state.inventory.filter(product =>
        [product.name, ...(product.aliases || [])].some(name => name.toLowerCase().includes(query))
      );
      list.innerHTML = products.map(product => {
        const onBill = state.cart.find(item => item.productId === product.id);
        const available = (onBill?.quantity || 0) + 1 <= product.stock;
        return `<div class="picker-row">
          <div><strong>${escapeHtml(product.name)}</strong><small>₹${onBill?.unitPrice ?? product.price} / ${escapeHtml(product.unit)}</small></div>
          <button class="btn secondary" data-pick="${escapeHtml(product.id)}" ${available ? "" : "disabled"}>${available ? "Add" : "Stock limit"}</button>
        </div>`;
      }).join("") || '<p class="empty">No matching products.</p>';
    };
    search.addEventListener("input", render);
    list.addEventListener("click", event => {
      const button = event.target.closest("[data-pick]");
      if (!button) return;
      const existing = state.cart.find(item => item.productId === button.dataset.pick);
      addItemToCart(button.dataset.pick, 1, existing?.unitPrice ?? null);
      renderVoiceCart();
      closeModal();
    });
    render();
  }

  function renderVoiceCart() {
    const listEl = document.getElementById("cartList");
    const totalsEl = document.getElementById("cartTotals");
    const negEl = document.getElementById("negotiationArea");
    const badge = document.getElementById("cartCountBadge");
    if (!listEl || !totalsEl) return;

    const itemCount = state.cart.length;
    document.getElementById("viewBillBtn").textContent = itemCount ? `View bill (${itemCount})` : "View bill";
    if (badge) badge.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
    for (const id of ["clearCartBtn", "payCashBtn", "payUpiBtn", "payKhataBtn"]) {
      document.getElementById(id).disabled = !itemCount;
    }

    if (!state.cart.length) {
      listEl.innerHTML = `
        <div class="empty">
          <span class="empty-icon"><svg aria-hidden="true"><use href="#i-orders"/></svg></span>
          <strong>No items yet</strong>
          <small>Add a product or confirm a customer request.</small>
        </div>
      `;
      if (negEl) negEl.innerHTML = "";
      totalsEl.innerHTML = `
        <div class="total-row"><span>Subtotal</span><span>₹0.00</span></div>
        <div class="total-row grand"><span>Total</span><span>₹0.00</span></div>
      `;
      return;
    }

    // Cart Lines
    listEl.innerHTML = state.cart.map(item => `
      <div class="cart-line">

        <div>
          <strong>${escapeHtml(item.name)}</strong>
          <small>₹${item.unitPrice} / ${escapeHtml(item.unit)}</small>
          <div class="qty-controls">
            <button data-dec="${item.productId}">-</button>
            <span style="font-weight:700;font-size:0.85rem;min-width:30px;text-align:center;">${item.quantity} ${escapeHtml(item.unit)}</span>
            <button data-inc="${item.productId}">+</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="amount">₹${item.lineTotal.toFixed(2)}</div>
          <button data-remove="${item.productId}" style="border:0;background:none;color:var(--red);cursor:pointer;font-size:0.75rem;padding:2px 0;">Remove</button>
        </div>
      </div>
    `).join("");

    // Wire quantity controls
    listEl.querySelectorAll("[data-inc]").forEach(btn => {
      btn.addEventListener("click", () => updateItemQuantity(btn.dataset.inc, 1));
    });
    listEl.querySelectorAll("[data-dec]").forEach(btn => {
      btn.addEventListener("click", () => updateItemQuantity(btn.dataset.dec, -1));
    });
    listEl.querySelectorAll("[data-remove]").forEach(btn => {
      btn.addEventListener("click", () => removeItemFromCart(btn.dataset.remove));
    });

    // Negotiation Box
    if (negEl) {
      if (state.evaluatedOffer) {
        const off = state.evaluatedOffer;
        negEl.innerHTML = `
          <div class="approval">
            <strong style="display:block;margin-bottom:4px;">
              ${off.accepted ? "✅ Safe Margin Approved" : "⚠️ Low Margin Negotiation Alert"}
            </strong>
            <p style="margin:2px 0 6px;">
              Customer offered <strong>₹${off.offer}</strong> for <strong>${off.product.name}</strong>.
              ${off.accepted ? "This price is within the merchant's configured policy." : `This price is outside policy. Suggested counter: <strong>₹${off.counterOffer}</strong>.`}
            </p>
            <div style="display:flex;gap:6px;">
              ${off.accepted ? `<button id="acceptOfferBtn" class="btn primary" style="padding:5px 9px;font-size:0.72rem;">Merchant approve ₹${off.offer}</button>` : ""}
              <button id="counterOfferBtn" class="btn secondary" style="padding:5px 9px;font-size:0.72rem;">Counter ₹${off.counterOffer}</button>
              <button id="dismissOfferBtn" class="btn danger" style="padding:5px 9px;font-size:0.72rem;">Dismiss</button>
            </div>
          </div>
        `;

        document.getElementById("acceptOfferBtn")?.addEventListener("click", () => {
          applyNegotiatedPrice(off.product, off.offer);
          state.negotiations.push({ decision: "ACCEPTED", offer: off.offer, productId: off.product.id, at: new Date().toISOString() });
          state.evaluatedOffer = null;
          showToast(`Applied agreed price ₹${off.offer} for ${off.product.name}`);
          persist();
          renderVoiceCart();
        });

        document.getElementById("counterOfferBtn")?.addEventListener("click", () => {
          applyNegotiatedPrice(off.product, off.counterOffer);
          state.negotiations.push({ decision: "COUNTERED", offer: off.offer, counterOffer: off.counterOffer, productId: off.product.id, at: new Date().toISOString() });
          state.evaluatedOffer = null;
          showToast(`Applied counter-offer ₹${off.counterOffer} for ${off.product.name}`);
          speak(`Counter offer of ${off.counterOffer} rupees added to bill`);
          persist();
          renderVoiceCart();
        });

        document.getElementById("dismissOfferBtn")?.addEventListener("click", () => {
          state.evaluatedOffer = null;
          renderVoiceCart();
        });
      } else {
        negEl.innerHTML = "";
      }
    }

    // Totals
    const { subtotal, discount, total } = getCartTotals();
    totalsEl.innerHTML = `
      <div class="total-row"><span>Subtotal</span><span>₹${subtotal.toFixed(2)}</span></div>
      ${discount > 0 ? `<div class="total-row" style="color:var(--green)"><span>Discount</span><span>-₹${discount.toFixed(2)}</span></div>` : ""}
      <div class="total-row grand"><span>Grand Total</span><span>₹${total.toFixed(2)}</span></div>
    `;
  }

  // 3. INVENTORY
  function renderInventory() {
    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Inventory</h1>
          <p>Manage products, prices, and available stock.</p>
        </div>
        <button id="addNewProductBtn" class="btn primary">+ Add Product</button>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="search">
            <svg aria-hidden="true"><use href="#i-search"/></svg><input type="search" aria-label="Search inventory" id="invSearchInput" placeholder="Search by name, category, or multilingual alias...">
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Cost Price</th>
                <th>Selling Price</th>
                <th>Min Margin</th>
                <th>Floor Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="inventoryTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    renderInventoryRows();

    const searchInput = document.getElementById("invSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", e => {
        renderInventoryRows(e.target.value.toLowerCase().trim());
      });
    }

    const addBtn = document.getElementById("addNewProductBtn");
    if (addBtn) addBtn.addEventListener("click", showAddProductModal);
  }

  function renderInventoryRows(query = "") {
    const tbody = document.getElementById("inventoryTableBody");
    if (!tbody) return;

    const filtered = state.inventory.filter(p => {
      if (!query) return true;
      const inName = p.name.toLowerCase().includes(query);
      const inCat = p.category.toLowerCase().includes(query);
      const inAlias = (p.aliases || []).some(a => a.toLowerCase().includes(query));
      return inName || inCat || inAlias;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:25px;color:var(--muted);">No matching products found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(p => {
      const margin = p.marginPercent || state.settings.defaultMargin;
      const floor = Math.round((p.cost / (1 - margin / 100)) * 100) / 100;
      const isLow = p.stock < 15;

      return `
        <tr>
          <td>
            <strong>${escapeHtml(p.name)}</strong><br>
            <small style="color:var(--muted);">${p.unit}</small>
          </td>
          <td>${escapeHtml(p.category)}</td>
          <td>₹${p.cost}</td>
          <td><strong>₹${p.price}</strong></td>
          <td>${margin}%</td>
          <td><span style="color:var(--green);font-weight:700;">₹${floor}</span></td>
          <td>
            <span class="badge ${isLow ? "low" : ""}">${p.stock} ${p.unit}</span>
          </td>
          <td>
            <button data-restock="${p.id}" class="btn secondary" style="padding:4px 8px;font-size:0.75rem;">+ Restock</button>
            <button data-delete="${p.id}" class="btn danger" style="padding:4px 8px;font-size:0.75rem;">Delete</button>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("[data-restock]").forEach(btn => {
      btn.addEventListener("click", () => {
        const prod = state.inventory.find(p => p.id === btn.dataset.restock);
        if (prod) {
          prod.stock += 20;
          persist();
          renderInventoryRows(query);
          showToast(`Restocked 20 units of ${prod.name}`);
        }
      });
    });

    tbody.querySelectorAll("[data-delete]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (confirm("Delete this product from inventory?")) {
          state.inventory = state.inventory.filter(p => p.id !== btn.dataset.delete);
          persist();
          renderInventoryRows(query);
          showToast("Product deleted");
        }
      });
    });
  }

  function showAddProductModal() {
    const html = `
      <h2>Add New Inventory Item</h2>
      <form id="addProductForm">
        <div class="fields">
          <div class="field full">
            <label for="pName">Product Name (English / Tamil / Hindi)</label>
            <input type="text" id="pName" placeholder="e.g. Sona Masoori Rice / சோனா மசூரி" required>
          </div>
          <div class="field">
            <label for="pCategory">Category</label>
            <select id="pCategory">
              <option value="Grains">Grains</option>
              <option value="Oils">Oils</option>
              <option value="Pulses">Pulses</option>
              <option value="Spices & Essentials">Spices & Essentials</option>
              <option value="Flours">Flours</option>
              <option value="Beverages">Beverages</option>
            </select>
          </div>
          <div class="field">
            <label for="pUnit">Unit</label>
            <select id="pUnit">
              <option value="kg">kg</option>
              <option value="litre">litre</option>
              <option value="packet">packet</option>
              <option value="bottle">bottle</option>
            </select>
          </div>
          <div class="field">
            <label for="pCost">Wholesale Cost (₹)</label>
            <input type="number" id="pCost" min="0" step="0.01" required>
          </div>
          <div class="field">
            <label for="pPrice">Selling Price (₹)</label>
            <input type="number" id="pPrice" min="0" step="0.01" required>
          </div>
          <div class="field">
            <label for="pMargin">Min Margin Floor (%)</label>
            <input type="number" id="pMargin" min="0" max="80" required value="${state.settings.defaultMargin}">
          </div>
          <div class="field">
            <label for="pStock">Initial Stock</label>
            <input type="number" id="pStock" min="0" step="0.01" required value="50">
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn secondary" data-close>Cancel</button>
          <button type="submit" class="btn primary">Save Product</button>
        </div>
      </form>
    `;

    openModal(html);

    const form = document.getElementById("addProductForm");
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const name = document.getElementById("pName").value.trim();
        const category = document.getElementById("pCategory").value;
        const unit = document.getElementById("pUnit").value;
        const cost = parseFloat(document.getElementById("pCost").value);
        const price = parseFloat(document.getElementById("pPrice").value);
        const marginPercent = parseFloat(document.getElementById("pMargin").value);
        const stock = parseFloat(document.getElementById("pStock").value);

        const newProd = {
          id: "prod-" + Date.now(),
          name,
          category,
          unit,
          cost,
          price,
          marginPercent,
          stock,
          icon: category === "Oils" ? "🛢️" : category === "Grains" ? "🌾" : "📦",
          aliases: [name.toLowerCase()]
        };

        state.inventory.push(newProd);
        persist();
        closeModal();
        renderInventoryRows();
        showToast(`Added ${name} to inventory!`);
      });
    }
  }

  // 4. ORDERS
  function renderOrders() {
    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Orders</h1>
          <p>Find past sales and print receipts.</p>
        </div>
        <a class="btn primary" href="#/sale">New sale</a>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="search">
            <svg aria-hidden="true"><use href="#i-search"/></svg><input type="search" aria-label="Search orders" id="orderSearchInput" placeholder="Search order ID, item name, or customer...">
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date & Time</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Payment Mode</th>
                <th>Total</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody id="ordersTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    renderOrderRows();

    const searchInput = document.getElementById("orderSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", e => {
        renderOrderRows(e.target.value.toLowerCase().trim());
      });
    }
  }

  function renderOrderRows(query = "") {
    const tbody = document.getElementById("ordersTableBody");
    if (!tbody) return;

    const filtered = state.orders.filter(o => {
      if (!query) return true;
      const inId = o.orderId.toLowerCase().includes(query);
      const inCust = (o.customerName || "").toLowerCase().includes(query);
      const inItems = o.items.some(i => i.name.toLowerCase().includes(query));
      return inId || inCust || inItems;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:25px;color:var(--muted);">No orders found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(o => `
      <tr>
        <td><strong>${o.orderId}</strong></td>
        <td>${new Date(o.date).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</td>
        <td>${escapeHtml(o.customerName || "Counter")}</td>
        <td>${o.items.map(i => `${i.quantity} ${escapeHtml(i.name)}`).join(", ")}</td>
        <td>
          <span class="badge ${o.paymentMode === "UPI" ? "" : o.paymentMode === "Khata" ? "pending" : "low"}">
            ${o.paymentMode}
          </span>
        </td>
        <td><strong>₹${o.total}</strong></td>
        <td>
          <button data-view-receipt="${o.orderId}" class="btn secondary" style="padding:4px 8px;font-size:0.75rem;">View Receipt</button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-view-receipt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const order = state.orders.find(o => o.orderId === btn.dataset.viewReceipt);
        if (order) showReceiptModal(order);
      });
    });
  }

  // 5. CREDIT BOOK (KHATA)
  function renderCreditBook() {
    const totalOutstanding = state.creditBook.reduce((sum, c) => sum + c.balance, 0);

    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Credit book</h1>
          <p>Track balances and record customer repayments.</p>
        </div>
        <button id="addCustomerBtn" class="btn primary">+ New Customer</button>
      </div>

      <div class="card credit-total" style="margin-bottom:20px;">
        <small>Total Outstanding Market Credit</small>
        <strong>₹${totalOutstanding.toLocaleString("en-IN")}</strong>
        <span>${state.creditBook.length} active customer accounts</span>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Outstanding Balance</th>
                <th>Last Active</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="khataTableBody"></tbody>
          </table>
        </div>
      </div>
    `;

    renderKhataRows();

    const addCustBtn = document.getElementById("addCustomerBtn");
    if (addCustBtn) addCustBtn.addEventListener("click", showAddCustomerModal);
  }

  function renderKhataRows() {
    const tbody = document.getElementById("khataTableBody");
    if (!tbody) return;

    tbody.innerHTML = state.creditBook.map(c => `
      <tr>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td>${escapeHtml(c.phone)}</td>
        <td><strong style="color:var(--amber);">₹${c.balance}</strong></td>
        <td><small style="color:var(--muted);">${escapeHtml(c.lastTx)}</small></td>
        <td>${escapeHtml(c.notes || "-")}</td>
        <td>
          <button data-repay="${c.id}" class="btn primary" style="padding:4px 8px;font-size:0.75rem;">Record Repayment</button>
          <button data-remind="${c.id}" class="btn secondary" style="padding:4px 8px;font-size:0.75rem;">WhatsApp</button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-repay]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cust = state.creditBook.find(c => c.id === btn.dataset.repay);
        if (!cust) return;
        const amountStr = prompt(`Record payment from ${cust.name} (Current balance: ₹${cust.balance}):`, cust.balance);
        if (amountStr) {
          const amt = parseFloat(amountStr);
          if (amt > 0) {
            cust.balance = Math.max(0, Math.round((cust.balance - amt) * 100) / 100);
            cust.lastTx = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
            persist();
            renderCreditBook();
            showToast(`Recorded payment of ₹${amt} from ${cust.name}`);
          }
        }
      });
    });

    tbody.querySelectorAll("[data-remind]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cust = state.creditBook.find(c => c.id === btn.dataset.remind);
        if (!cust) return;
        const msg = encodeURIComponent(`Vanakkam ${cust.name}, this is a friendly reminder from ${state.settings.businessName}. Your pending bill balance is ₹${cust.balance}. You can pay via UPI to ${state.settings.upiId}. Thank you!`);
        const url = `https://wa.me/91${cust.phone}?text=${msg}`;
        window.open(url, "_blank");
      });
    });
  }

  function showAddCustomerModal() {
    const html = `
      <h2>Add New Khata Customer</h2>
      <form id="addCustomerForm">
        <div class="fields">
          <div class="field full">
            <label for="custName">Customer Full Name</label>
            <input type="text" id="custName" required placeholder="e.g. R. Selvam">
          </div>
          <div class="field full">
            <label for="custPhone">Phone Number (10 digits)</label>
            <input type="tel" id="custPhone" required placeholder="9840123456" pattern="[0-9]{10}">
          </div>
          <div class="field">
            <label for="custBalance">Opening Credit Balance (₹)</label>
            <input type="number" id="custBalance" value="0" step="1">
          </div>
          <div class="field">
            <label for="custNotes">Notes / Address</label>
            <input type="text" id="custNotes" placeholder="e.g. Near Tea shop">
          </div>
        </div>
        <div class="form-actions">
          <button type="button" class="btn secondary" data-close>Cancel</button>
          <button type="submit" class="btn primary">Save Customer</button>
        </div>
      </form>
    `;

    openModal(html);

    const form = document.getElementById("addCustomerForm");
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const name = document.getElementById("custName").value.trim();
        const phone = document.getElementById("custPhone").value.trim();
        const balance = parseFloat(document.getElementById("custBalance").value) || 0;
        const notes = document.getElementById("custNotes").value.trim();

        state.creditBook.push({
          id: "cr-" + Date.now(),
          name,
          phone,
          balance,
          lastTx: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
          notes
        });

        persist();
        closeModal();
        renderCreditBook();
        showToast(`Added ${name} to Credit Book`);
      });
    }
  }

  // SETTINGS
  function renderSettings() {
    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Settings</h1>
          <p>Manage your store details, languages, and payment settings.</p>
        </div>
      </div>

      <div class="card integration-panel">
        <div class="integration-head"><div><h2>Integration readiness</h2></div></div>
        <div class="integration-grid">
          <div class="integration-row"><span class="provider-mark">G</span><div><strong>Gnani Speech</strong><small>STT and TTS</small></div><span id="statusGnani" class="status-label">Checking…</span></div>
          <div class="integration-row"><span class="provider-mark">✦</span><div><strong>Gemini</strong><small>Language reasoning</small></div><span id="statusGemini" class="status-label">Checking…</span></div>
          <div class="integration-row"><span class="provider-mark">S</span><div><strong>SQLite</strong><small>Prototype database</small></div><span id="statusDatabase" class="status-label">Checking…</span></div>
          <div class="integration-row"><span class="provider-mark">J</span><div><strong>JWT login</strong><small>Local merchant access</small></div><span id="statusAuth" class="status-label">Checking…</span></div>
        </div>

      </div>

      <div class="settings-grid">
        <div class="card settings-menu">
          <h2>Demo data</h2><p>Restore the sample products, orders, and credit accounts.</p><button id="resetDemoBtn" class="btn danger">Reset demo data</button>
        </div>

        <div class="card">
          <form id="settingsForm">
            <h2 style="margin-top:0;">Merchant Profile</h2>
            <div class="fields">
              <div class="field full">
                <label for="setBusinessName">Business Name</label>
                <input type="text" id="setBusinessName" value="${escapeHtml(state.settings.businessName)}" required>
              </div>
              <div class="field full">
                <label for="setLocation">Location / Address</label>
                <input type="text" id="setLocation" value="${escapeHtml(state.settings.location)}" required>
              </div>
              <div class="field full">
                <label for="setUpiId">Merchant UPI ID (VPA)</label>
                <input type="text" id="setUpiId" value="${escapeHtml(state.settings.upiId)}" required placeholder="merchant@upi">
                <small style="color:var(--muted);font-size:0.75rem;">Used to create a UPI payment request link; this does not verify payment</small>
              </div>
              <div class="field">
                <label for="setDefaultMargin">Default Gross Margin Floor (%)</label>
                <input type="number" id="setDefaultMargin" value="${state.settings.defaultMargin}" min="5" max="80" required>
              </div>
              <div class="field"><label for="setMerchantLanguage">Merchant language</label><select id="setMerchantLanguage">${LANGUAGES.map(([code, english, native]) => `<option value="${code}" ${state.settings.merchantLanguage === code ? "selected" : ""}>${english} · ${native}</option>`).join("")}</select></div>
              <div class="field"><label for="setCustomerLanguage">Default customer language</label><select id="setCustomerLanguage">${LANGUAGES.map(([code, english, native]) => `<option value="${code}" ${state.settings.customerLanguage === code ? "selected" : ""}>${english} · ${native}</option>`).join("")}</select></div>
              <label class="field full">Tamil playback voice<select id="tamilVoice"></select></label>
              <div class="field full" style="display:flex;align-items:center;gap:10px;margin-top:6px;">
                <input type="checkbox" id="setTts" ${state.settings.ttsEnabled ? "checked" : ""} style="width:20px;height:20px;">
                <label for="setTts" style="margin:0;cursor:pointer;">Enable Voice Speech Synthesis (Speaks confirmations & counter-offers back)</label>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn primary">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const voiceSelect = document.getElementById("tamilVoice");
    const refreshVoices = () => {
      const selected = voiceSelect.value || state.settings.tamilVoice || "auto";
      const voices = window.speechSynthesis?.getVoices() || [];
      voiceSelect.replaceChildren(new Option("Automatic · Tamil", "auto"), new Option("Gnani Tamil", "provider"));
      voices.filter(voice => /^ta(?:[-_]|$)/i.test(voice.lang)).forEach(voice => voiceSelect.add(new Option(voice.name, voice.name)));
      voiceSelect.value = selected;
      if (!voiceSelect.value) voiceSelect.value = "auto";
    };
    refreshVoices();
    window.speechSynthesis?.addEventListener("voiceschanged", refreshVoices, { once: true });

    apiGet("/api/config/status")
      .then(result => {
        for (const [provider, configured] of Object.entries(result.configured || {})) {
          const target = document.getElementById(`status${provider[0].toUpperCase()}${provider.slice(1)}`);
          if (!target) continue;
          target.textContent = configured ? "Available" : "Not configured";
          target.classList.toggle("configured", configured);
        }
      })
      .catch(() => document.querySelectorAll(".status-label").forEach(label => label.textContent = "Unavailable"));

    const form = document.getElementById("settingsForm");
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        state.settings.businessName = document.getElementById("setBusinessName").value.trim();
        state.settings.location = document.getElementById("setLocation").value.trim();
        state.settings.upiId = document.getElementById("setUpiId").value.trim();
        state.settings.defaultMargin = parseFloat(document.getElementById("setDefaultMargin").value);
        state.settings.merchantLanguage = document.getElementById("setMerchantLanguage").value;
        state.settings.customerLanguage = document.getElementById("setCustomerLanguage").value;
        state.settings.primaryLanguage = state.settings.merchantLanguage;
        state.settings.tamilVoice = voiceSelect.value;
        state.settings.ttsEnabled = document.getElementById("setTts").checked;

        persist();
        showToast("Settings saved successfully!");
      });
    }

    const resetBtn = document.getElementById("resetDemoBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Reset all inventory, orders, and credit data to factory demo state?")) {
          state.inventory = structuredClone(DEFAULT_CATALOG);
          state.settings = { ...DEFAULT_SETTINGS };
          state.orders = structuredClone(DEFAULT_ORDERS);
          state.creditBook = structuredClone(DEFAULT_CREDIT_BOOK);
          state.cart = [];
          state.discount = 0;
          state.negotiations = [];
          persist();
          renderSettings();
          showToast("Factory demo data restored!");
        }
      });
    }
  }

  // --- Help Modal ---
  function showHelpModal() {
    const html = `
      <h2>MarketVoice AI — User Guide</h2>
      <div style="font-size:0.9rem;line-height:1.6;color:var(--ink);">
        <p><strong>Welcome to MarketVoice AI!</strong> An intelligent multilingual voice commerce system for Indian merchants.</p>

        <h3 style="margin-top:14px;color:var(--green);">1. Hands-Free Voice Sales</h3>
        <p>Navigate to <strong>Voice Sale</strong> and tap the microphone. Speak naturally in Tamil, Hindi, or English:</p>
        <ul>
          <li><em>"2 kg Ponni Rice and 1 litre oil"</em></li>
          <li><em>"Customer asks rice for ₹45"</em> (Evaluates margin floor!)</li>
          <li><em>"Discount 10 rupees"</em></li>
          <li><em>"Complete with UPI"</em></li>
        </ul>

        <h3 style="margin-top:14px;color:var(--green);">2. Margin Safeguard & Bargaining</h3>
        <p>Customers love to bargain. MarketVoice uses the deterministic gross-margin formula:
        <code>floor = cost / (1 - margin% / 100)</code>.
        If an offer falls below your floor, the assistant calculates a fair counter-offer in real time so you never sell at a loss!</p>

        <h3 style="margin-top:14px;color:var(--green);">3. Instant UPI Checkout</h3>
        <p>When an order is confirmed, MarketVoice creates a UPI payment request with the exact amount. Payment remains pending until the merchant confirms receipt.</p>

        <h3 style="margin-top:14px;color:var(--green);">4. Merchant Khata (Credit)</h3>
        <p>Supports Indian Kirana udhaar with one-click WhatsApp payment reminders.</p>
      </div>
      <div class="form-actions">
        <button class="btn primary" data-close>Got It!</button>
      </div>
    `;
    openModal(html);
  }

  async function updateConnectivity() {
    const notice = document.getElementById("offlineNotice");
    const login = document.getElementById("loginSubmit");
    if (!notice || !login) return;
    const reachable = navigator.onLine && await fetch("/api/health", {
      cache: "no-store",
      signal: AbortSignal.timeout(3000)
    }).then(response => response.ok).catch(() => false);
    notice.hidden = reachable;
    if (!reachable) login.disabled = true;
    else if (login.textContent.trim().startsWith("Sign in")) login.disabled = false;
  }

  // --- Initialize App ---
  let deferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const installBtn = document.getElementById("installBtn");
    if (installBtn) installBtn.hidden = false;
  });

  async function init() {
    // Help button
    const helpBtn = document.getElementById("helpBtn");
    if (helpBtn) {
      helpBtn.addEventListener("click", showHelpModal);
    }

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        clearSession();
        renderRoute();
        showToast("Signed out");
      });
    }

    const installBtn = document.getElementById("installBtn");
    if (installBtn) {
      installBtn.addEventListener("click", async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    // Router hash change listener
    window.addEventListener("hashchange", () => {
      renderRoute();
      appContainer.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
    window.addEventListener("offline", updateConnectivity);
    window.addEventListener("online", () => {
      if (!state.authenticated && getAuthToken()) window.location.reload();
      else updateConnectivity();
    });

    // Restore a valid server session before showing the workspace.
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(console.warn);

    const existingToken = getAuthToken();
    if (existingToken) {
      try {
        const session = await apiGet("/api/auth/me");
        state.authenticated = true;
        state.authUser = session.user;
        await hydrateState();
      } catch {
        state.authenticated = false;
      }
    }

    // Initial load
    updateHeader();
    renderRoute();
  }

  // Run on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
