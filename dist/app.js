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
    orders: loadStorage("mv_orders", DEFAULT_ORDERS),
    creditBook: loadStorage("mv_credit", DEFAULT_CREDIT_BOOK),
    cart: loadStorage("mv_cart", []),
    discount: loadStorage("mv_discount", 0),
    negotiations: loadStorage("mv_negotiations", []),
    evaluatedOffer: null,
    speakerMode: "customer", // "customer" or "merchant"
    isListening: false,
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
    const current = Array.isArray(catalog) ? catalog.map(item => ({ ...item })) : [];
    const byId = new Map(current.map(item => [item.id, item]));
    for (const seed of DEFAULT_CATALOG) {
      if (!byId.has(seed.id)) current.push({ ...seed });
      else if (seed.id === "prod-oil-groundnut" || seed.id === "prod-oil-coconut") {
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
    if (element) element.innerHTML = `<span class="online-dot"></span> ${escapeHtml(label)}`;
  }

  function syncStateToDatabase() {
    if (!state.authenticated) return stateSync;
    const snapshot = stateSnapshot();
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

  async function toggleSpeech() {
    if (state.isListening && mediaRecorder) {
      mediaRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      showToast("Microphone recording is unavailable. Type the message below.", "warn");
      return;
    }
    try {
      if (activeAudio) { activeAudio.pause(); activeAudio = null; }
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      mediaChunks = [];
      mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorder.ondataavailable = event => { if (event.data.size) mediaChunks.push(event.data); };
      mediaRecorder.onstop = processRecording;
      mediaRecorder.start();
      state.isListening = true;
      state.speechStatus = "listening";
      updateMicUI(true);
      recordingTimer = setTimeout(() => { if (mediaRecorder?.state === "recording") mediaRecorder.stop(); }, 20000);
    } catch (error) {
      showToast(`Microphone unavailable: ${error.message}`, "warn");
    }
  }

  async function processRecording() {
    clearTimeout(recordingTimer);
    state.isListening = false;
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
      await activeAudio.play();
    } catch (error) {
      showToast(`Audio reply unavailable: ${error.message}`, "warn");
    }
  }

  // --- Voice Intent Handler ---
  async function handleVoiceTranscript(rawText, meta = {}) {
    const transcriptEl = document.getElementById("transcriptText");
    if (transcriptEl) transcriptEl.textContent = rawText;

    try {
      updateMicUI(false, "Translating and understanding…");
      const sourceLanguage = speakingLanguage();
      const targetLanguage = listeningLanguage();
      const [translation, parsed] = await Promise.all([
        apiPost("/api/translate", { text: rawText, sourceLanguage, targetLanguage }),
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
      state.lastConversation = { original: rawText, translation: "Translation unavailable", sourceLanguage: speakingLanguage(), targetLanguage: listeningLanguage(), speakerMode: state.speakerMode, error: e.message };
      renderConversationResult();
      showToast(e.message, "warn");
    } finally {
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
      <div class="translation-block"><span>Translation for ${turn.speakerMode === "customer" ? "merchant" : "customer"}</span><strong>${escapeHtml(turn.translation)}</strong><button id="replayTranslation" class="icon-btn" aria-label="Replay translated audio">▶</button></div>
      ${pending.length ? `<div class="detected-items"><div><span>Detected for bill</span><strong>${pending.map(item => `${item.quantity} ${escapeHtml(item.unit)} ${escapeHtml(item.product.name)}`).join(", ")}</strong></div><button id="confirmDetectedBtn" class="btn primary">Confirm & add</button></div>` : state.lastAgentRun?.intent === "UNKNOWN" ? `<div class="clarify-note"><strong>Needs clarification</strong><span>${escapeHtml(state.lastAgentRun.reply)}</span></div>` : ""}
    `;
    document.getElementById("replayTranslation")?.addEventListener("click", () => speak(turn.translation, turn.targetLanguage));
    document.getElementById("confirmDetectedBtn")?.addEventListener("click", () => {
      const added = [...state.pendingBillItems];
      added.forEach(item => addItemToCart(item.product.id, item.quantity));
      state.pendingBillItems = [];
      renderConversationResult();
      renderVoiceCart();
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
    existing.quantity = Math.round((existing.quantity + delta) * 100) / 100;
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
      const itemSummary = state.cart.map(item => `${item.quantity} ${item.unit} ${item.name}`).join(", ");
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

    const { total } = getCartTotals();
    const idempotencyKey = "MV-CHECKOUT-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);

    try {
      // 1. Process Checkout atomically via backend
      const checkoutRes = await apiPost("/api/checkout", {
        cart: state.cart,
        inventory: state.inventory,
        discount: state.discount,
        idempotencyKey
      });

      // Update inventory from checkout response
      state.inventory = checkoutRes.inventory;

      // 2. Generate UPI URI if UPI mode
      let upiUri = "";
      if (paymentMode === "UPI") {
        const upiRes = await apiPost("/api/upi", {
          upiId: state.settings.upiId,
          businessName: state.settings.businessName,
          amount: total,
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

      state.orders.unshift(completedOrder);
      persist();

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
    }
  }

  function initiateKhataCheckout() {
    if (!state.cart.length) {
      showToast("Cart is empty", "warn");
      return;
    }
    const { total } = getCartTotals();

    const options = state.creditBook.map(c => `<option value="${c.id}">${c.name} (${c.phone}) - Bal: ₹${c.balance}</option>`).join("");

    const html = `
      <h2>Add Sale to Customer Khata</h2>
      <p style="color:var(--muted);font-size:0.88rem;">Select customer to charge credit of <strong>₹${total}</strong></p>
      <form id="khataCheckoutForm">
        <div class="field full" style="margin-bottom:14px;">
          <label>Select Customer Account</label>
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
        if (!customer) return;

        try {
          const idempotencyKey = "MV-KHATA-" + Date.now();
          const checkoutRes = await apiPost("/api/checkout", {
            cart: state.cart,
            inventory: state.inventory,
            discount: state.discount,
            idempotencyKey
          });

          state.inventory = checkoutRes.inventory;
          customer.balance = Math.round((customer.balance + total) * 100) / 100;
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
          persist();

          state.cart = [];
          state.discount = 0;
          state.evaluatedOffer = null;
          closeModal();
          showToast(`₹${total} added to ${customer.name}'s Khata account.`);
          speak(`Added ${total} rupees to ${customer.name}'s credit book.`);
          renderVoiceCart();
        } catch (err) {
          showToast(err.message, "warn");
        }
      });
    }
  }

  function showReceiptModal(order) {
    const linesHtml = order.items.map(it => `
      <div class="receipt-line">
        <span>${it.name} × ${it.quantity}</span>
        <strong>₹${Number(it.lineTotal ?? (it.unitPrice * it.quantity)).toFixed(2)}</strong>
      </div>
    `).join("");

    const isUpi = order.paymentMode === "UPI" && order.upiUri;

    const qrSection = isUpi ? `
      <div class="payment-pending"><span>UPI payment request</span><strong>${order.paymentStatus === "CONFIRMED" ? "Manually confirmed" : "Pending manual confirmation"}</strong></div>
      <p style="font-size:0.75rem;color:var(--muted);margin:6px 0 12px;">Opening a UPI app does not verify that payment was received.</p>
      <div style="display:flex;gap:8px;justify-content:center;margin-bottom:15px;">
        <button id="copyUpiBtn" class="btn secondary" style="font-size:0.78rem;">Copy UPI Link</button>
        <a href="${order.upiUri}" class="btn orange" style="font-size:0.78rem;">Open in UPI App</a>
      </div>
      ${order.paymentStatus !== "CONFIRMED" ? `<button id="confirmUpiPaidBtn" class="btn primary">Merchant: mark payment received</button>` : `<span class="badge">Payment manually confirmed</span>`}
    ` : `
      <div style="margin:20px 0;padding:12px;background:var(--mint);border-radius:10px;color:var(--green);font-weight:700;">
        Paid via ${order.paymentMode} · ₹${Number(order.total).toFixed(2)}
      </div>
    `;

    const html = `
      <div class="receipt">
        <div class="receipt-head">
          <h2 style="margin:0 0 4px;">${state.settings.businessName}</h2>
          <small style="color:var(--muted);">${state.settings.location}</small><br>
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
    const avatar = document.querySelector(".avatar");
    if (avatar && state.authUser?.email) avatar.title = state.authUser.email;
  }

  function updateNav(route) {
    state.activeRoute = route;
    document.querySelectorAll("#nav a, .mobile-nav a").forEach(link => {
      link.classList.toggle("active", link.dataset.route === route);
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
    const route = hash.split("?")[0] || "voice";
    updateNav(route);

    if (route === "dashboard" || route === "voice") renderVoiceSale();
    else if (route === "inventory") renderInventory();
    else if (route === "orders") renderOrders();
    else if (route === "settings") renderSettings();
    else renderVoiceSale();
  }

  function renderLogin() {
    appContainer.innerHTML = `
      <div class="login-layout">
        <section class="login-brand-panel" aria-label="MarketVoice introduction">
          <a class="login-brand" href="#" aria-label="MarketVoice">
            <span class="brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4m4-8v12m4-16v20m4-16v12m4-8v4"/></svg></span>
            <span><strong>MarketVoice</strong><small>Merchant workspace</small></span>
          </a>
          <div class="login-message"><span>LOCAL COMMERCE, SIMPLIFIED</span><h1>Your counter,<br>under control.</h1><p>Orders, stock, customer credit, and voice-assisted selling in one focused workspace.</p></div>
          <div class="login-proof"><span class="online-dot"></span><span><strong>Local-first demo</strong><small>Your merchant data stays in this browser.</small></span></div>
        </section>
        <section class="login-form-panel">
          <form id="loginForm" class="login-card">
            <div class="login-kicker">SECURE ACCESS</div>
            <h2>Welcome back</h2>
            <p>Sign in to your merchant workspace.</p>
            <div class="field login-field"><label for="loginEmail">Email</label><input id="loginEmail" type="email" autocomplete="username" value="merchant@marketvoice.local" required></div>
            <div class="field login-field"><label for="loginPassword">Password</label><input id="loginPassword" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
            <div id="loginError" class="login-error" role="alert" hidden></div>
            <button id="loginSubmit" class="btn primary login-submit" type="submit">Sign in <span>→</span></button>
            <div class="demo-credentials"><strong>Local demo account</strong><span>merchant@marketvoice.local</span><span>Password: marketvoice-demo</span></div>
          </form>
        </section>
      </div>
    `;

    const form = document.getElementById("loginForm");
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
        showToast("Signed in securely");
      } catch (loginError) {
        error.textContent = loginError.message;
        error.hidden = false;
        button.disabled = false;
        button.innerHTML = "Sign in <span>→</span>";
      }
    });
  }

  // 1. DASHBOARD
  function renderDashboard() {
    const todayKey = new Date().toLocaleDateString("en-CA");
    const todaySales = state.orders
      .filter(order => new Date(order.date).toLocaleDateString("en-CA") === todayKey)
      .reduce((sum, order) => sum + order.total, 0);
    const lowStockCount = state.inventory.filter(p => p.stock < 15).length;
    const totalCredit = state.creditBook.reduce((sum, c) => sum + c.balance, 0);

    const recentOrdersHtml = state.orders.slice(0, 5).map(o => `
      <div class="activity-row">
        <div class="product-icon">${o.paymentMode === "UPI" ? "📱" : o.paymentMode === "Khata" ? "📖" : "💵"}</div>
        <div>
          <strong>${o.items.map(i => i.name).join(", ").slice(0, 32)}...</strong>
          <small>${o.customerName} · ${o.paymentMode} · ${new Date(o.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
        </div>
        <div class="amount">₹${o.total}</div>
      </div>
    `).join("") || `<div class="empty">No orders processed yet today.</div>`;

    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Workspace</div>
          <h1>${state.settings.businessName}</h1>
          <p>Agentic commerce active in ${state.settings.primaryLanguage === "ta-IN" ? "Tamil" : "multilingual mode"} · ${state.orders.length} orders recorded</p>
        </div>
        <a href="#/voice" class="btn primary"><span>●</span> New voice sale</a>
      </div>

      <div class="grid metrics" style="margin-bottom:20px;">
        <div class="card metric">
          <small>Today's Sales</small>
          <strong>₹${todaySales.toLocaleString("en-IN")}</strong>
          <span class="delta">From recorded orders today</span>
        </div>
        <div class="card metric">
          <small>Voice Orders</small>
          <strong>${state.orders.length}</strong>
          <span class="delta">Local demo records</span>
        </div>
        <div class="card metric">
          <small>Low Stock Items</small>
          <strong class="${lowStockCount > 0 ? "stock-low" : ""}">${lowStockCount}</strong>
          <span class="delta warn">${lowStockCount} items below alert</span>
        </div>
        <div class="card metric">
          <small>Pending Khata (Credit)</small>
          <strong>₹${totalCredit.toLocaleString("en-IN")}</strong>
          <span class="delta warn">${state.creditBook.length} active debtors</span>
        </div>
      </div>

      <div class="hero-card" style="margin-bottom:20px;">
        <div class="eyebrow">Agentic counter</div>
        <h2 style="margin:0 0 8px;">One request, the right specialist</h2>
        <p>The supervisor routes each Tamil, Hindi, or English request to Sales, Negotiation, Inventory, Credit, or Checkout. Deterministic tools protect stock and margins; you approve sensitive actions.</p>
        <div class="hero-actions">
          <a href="#/voice" class="btn primary">Open sale counter</a>
          <a href="#/inventory" class="btn secondary">Review inventory</a>
        </div>
      </div>

      <div class="grid two">
        <div class="card">
          <div class="section-title">
            <h2>Weekly Sales Velocity</h2>
            <small style="color:var(--muted)">Mon - Sun</small>
          </div>
          <div class="bar-chart">
            <div class="bar-wrap"><div class="bar" style="height:45%;"></div><small>Mon</small></div>
            <div class="bar-wrap"><div class="bar" style="height:60%;"></div><small>Tue</small></div>
            <div class="bar-wrap"><div class="bar" style="height:75%;"></div><small>Wed</small></div>
            <div class="bar-wrap"><div class="bar" style="height:55%;"></div><small>Thu</small></div>
            <div class="bar-wrap"><div class="bar" style="height:85%;"></div><small>Fri</small></div>
            <div class="bar-wrap"><div class="bar" style="height:95%;"></div><small>Sat</small></div>
            <div class="bar-wrap"><div class="bar today" style="height:70%;"></div><small>Today</small></div>
          </div>
        </div>

        <div class="card">
          <div class="section-title">
            <h2>Live Counter Activity</h2>
            <a href="#/orders">View All Orders</a>
          </div>
          <div class="activity">
            ${recentOrdersHtml}
          </div>
        </div>
      </div>
    `;
  }

  // 2. VOICE SALE
  function renderVoiceSale() {
    const todayKey = new Date().toLocaleDateString("en-CA");
    const todayOrders = state.orders.filter(order => new Date(order.date).toLocaleDateString("en-CA") === todayKey);
    const todaySales = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const lowStockCount = state.inventory.filter(product => product.stock < 15).length;
    const languageOptions = selected => LANGUAGES.map(([code, english, native]) => `<option value="${code}" ${code === selected ? "selected" : ""}>${english} · ${native}</option>`).join("");
    appContainer.innerHTML = `
      <div class="page-head counter-head">
        <div>
          <div class="eyebrow">Multilingual counter</div>
          <h1>Listen. Translate. Sell.</h1>
          <p>Help customers in their language and turn confirmed requests into a bill.</p>
        </div>
        <button id="clearCartBtn" class="btn secondary">Clear bill</button>
      </div>

      <div class="counter-summary" aria-label="Today at a glance">
        <div><span>Today</span><strong>₹${todaySales.toLocaleString("en-IN")}</strong></div>
        <div><span>Completed sales</span><strong>${todayOrders.length}</strong></div>
        <div><span>Low stock</span><strong>${lowStockCount}</strong></div>
        <div class="speech-ready"><span>Speech</span><strong>Gnani ready</strong></div>
      </div>

      <div class="voice-layout">
        <div class="voice-stage">
          <div class="language-pair">
            <label><span>Merchant understands</span><select id="merchantLanguage">${languageOptions(state.settings.merchantLanguage)}</select></label>
            <div class="language-bridge" aria-hidden="true">⇄</div>
            <label><span>Customer speaks</span><select id="customerLanguage">${languageOptions(state.settings.customerLanguage)}</select></label>
          </div>

          <div class="speaker-controls" aria-label="Choose who is speaking">
            <button id="customerMicBtn" class="speaker-card ${state.speakerMode === "customer" ? "active" : ""}">
              <span class="speaker-icon">C</span>
              <span><strong>Customer speaks</strong><small>${escapeHtml(languageName(state.settings.customerLanguage))}</small></span>
              <span class="mini-mic">●</span>
            </button>
            <button id="merchantMicBtn" class="speaker-card ${state.speakerMode === "merchant" ? "active" : ""}">
              <span class="speaker-icon">M</span>
              <span><strong>Merchant replies</strong><small>${escapeHtml(languageName(state.settings.merchantLanguage))}</small></span>
              <span class="mini-mic">●</span>
            </button>
          </div>

          <div class="speech-status">
            <div class="wave"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div><strong id="micLabel">Tap either speaker to begin</strong><small>Tap again to finish · maximum 20 seconds</small></div>
          </div>

          <div id="conversationResult" class="conversation-result">
            <div class="conversation-empty">
              <span class="conversation-mark">“</span>
              <div><strong>Ready for the next customer</strong><p>MarketVoice translates both sides. Products are added only after you confirm the exact match.</p></div>
            </div>
          </div>

          <form id="typedCommandForm" class="typed-command counter-type">
            <label for="typedCommand">Type when the counter is noisy</label>
            <div><input id="typedCommand" autocomplete="off" placeholder="Enter the exact spoken sentence"><button class="btn primary" type="submit">Translate</button></div>
          </form>
          <div class="quick-chips demo-phrases">
            <span>Demo phrases</span>
            <button data-role="customer" data-language="hi-IN" data-chip="मुझे दो किलो पोन्नी चावल चाहिए">Hindi customer · 2 kg rice</button>
            <button data-role="customer" data-language="ta-IN" data-chip="ஒரு லிட்டர் தேங்காய் எண்ணெய்">Tamil · 1 L coconut oil</button>
            <button data-role="customer" data-language="en-IN" data-chip="Can you give Ponni Rice for 45 rupees?">English · negotiate rice</button>
          </div>
        </div>

        <div class="card cart-panel">
          <div class="section-title">
            <h2>Current Bill</h2>
            <span id="cartCountBadge" class="badge">${state.cart.length} items</span>
          </div>
          <div id="cartList" class="cart-list"></div>
          <div id="negotiationArea"></div>
          <div id="cartTotals" class="cart-totals"></div>
          <div class="bill-actions">
            <button id="payCashBtn" class="btn primary">Complete cash sale</button>
            <div>
              <button id="payUpiBtn" class="btn secondary">UPI request</button>
              <button id="payKhataBtn" class="btn secondary">Credit sale</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const useSpeaker = role => {
      state.speakerMode = role;
      toggleSpeech();
      document.getElementById("customerMicBtn")?.classList.toggle("active", role === "customer");
      document.getElementById("merchantMicBtn")?.classList.toggle("active", role === "merchant");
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
      if (!text) return;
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

  function renderVoiceCart() {
    const listEl = document.getElementById("cartList");
    const totalsEl = document.getElementById("cartTotals");
    const negEl = document.getElementById("negotiationArea");
    const badge = document.getElementById("cartCountBadge");
    if (!listEl || !totalsEl) return;

    if (badge) badge.textContent = `${state.cart.length} items`;

    if (!state.cart.length) {
      listEl.innerHTML = `
        <div class="empty">
          <span class="big">—</span>
          <strong>Bill is empty</strong>
          <small>Speak items into the mic or click the quick action chips.</small>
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
        <div class="product-icon" style="font-size:1.1rem;">${item.name.toLowerCase().includes("coconut") ? "🥥" : item.name.toLowerCase().includes("rice") ? "🌾" : item.name.toLowerCase().includes("oil") ? "🛢️" : item.name.toLowerCase().includes("dal") ? "🥣" : "📦"}</div>
        <div>
          <strong>${item.name}</strong>
          <small>₹${item.unitPrice} / ${item.unit}</small>
          <div class="qty-controls">
            <button data-dec="${item.productId}">-</button>
            <span style="font-weight:700;font-size:0.85rem;min-width:30px;text-align:center;">${item.quantity} ${item.unit}</span>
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
          <div class="eyebrow">STOCK & MARGIN MANAGEMENT</div>
          <h1>Inventory Catalog</h1>
          <p>Real-time stock tracking with algorithmic margin floors for voice bargaining.</p>
        </div>
        <button id="addNewProductBtn" class="btn primary">+ Add Product</button>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="search">
            <input type="text" id="invSearchInput" placeholder="Search by name, category, or multilingual alias...">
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
            <strong>${p.icon || "📦"} ${p.name}</strong><br>
            <small style="color:var(--muted);">${p.unit}</small>
          </td>
          <td>${p.category}</td>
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
            <label>Product Name (English / Tamil / Hindi)</label>
            <input type="text" id="pName" placeholder="e.g. Sona Masoori Rice / சோனா மசூரி" required>
          </div>
          <div class="field">
            <label>Category</label>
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
            <label>Unit</label>
            <select id="pUnit">
              <option value="kg">kg</option>
              <option value="litre">litre</option>
              <option value="packet">packet</option>
              <option value="bottle">bottle</option>
            </select>
          </div>
          <div class="field">
            <label>Wholesale Cost (₹)</label>
            <input type="number" id="pCost" step="0.5" required>
          </div>
          <div class="field">
            <label>Selling Price (₹)</label>
            <input type="number" id="pPrice" step="0.5" required>
          </div>
          <div class="field">
            <label>Min Margin Floor (%)</label>
            <input type="number" id="pMargin" value="${state.settings.defaultMargin}">
          </div>
          <div class="field">
            <label>Initial Stock</label>
            <input type="number" id="pStock" value="50">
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
        const stock = parseInt(document.getElementById("pStock").value, 10);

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
          <div class="eyebrow">TRANSACTIONS</div>
          <h1>Order History</h1>
          <p>Complete record of voice and counter sales with printable receipts.</p>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <div class="search">
            <input type="text" id="orderSearchInput" placeholder="Search order ID, item name, or customer...">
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
        <td>${o.customerName || "Counter"}</td>
        <td>${o.items.map(i => `${i.quantity} ${i.name}`).join(", ")}</td>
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
          <div class="eyebrow">UDHAAR REGISTER</div>
          <h1>Merchant Credit Book (Khata)</h1>
          <p>Track customer credit accounts, log repayments, and share WhatsApp UPI payment links.</p>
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
        <td><strong>${c.name}</strong></td>
        <td>${c.phone}</td>
        <td><strong style="color:var(--orange);">₹${c.balance}</strong></td>
        <td><small style="color:var(--muted);">${c.lastTx}</small></td>
        <td>${c.notes || "-"}</td>
        <td>
          <button data-repay="${c.id}" class="btn primary" style="padding:4px 8px;font-size:0.75rem;">Record Repayment</button>
          <button data-remind="${c.id}" class="btn secondary" style="padding:4px 8px;font-size:0.75rem;">💬 WhatsApp</button>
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
            <label>Customer Full Name</label>
            <input type="text" id="custName" required placeholder="e.g. R. Selvam">
          </div>
          <div class="field full">
            <label>Phone Number (10 digits)</label>
            <input type="tel" id="custPhone" required placeholder="9840123456" pattern="[0-9]{10}">
          </div>
          <div class="field">
            <label>Opening Credit Balance (₹)</label>
            <input type="number" id="custBalance" value="0" step="1">
          </div>
          <div class="field">
            <label>Notes / Address</label>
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

  // 6. ANALYTICS
  function renderAnalytics() {
    const totalRev = state.orders.reduce((sum, o) => sum + o.total, 0);
    const grossProfit = state.orders.reduce((orderSum, order) => {
      const itemProfit = order.items.reduce((sum, item) => {
        const product = state.inventory.find(p => p.id === item.productId || p.name === item.name);
        const cost = Number(item.cost ?? product?.cost ?? item.unitPrice);
        return sum + (Number(item.unitPrice) - cost) * Number(item.quantity);
      }, 0);
      return orderSum + itemProfit - Number(order.discount || 0);
    }, 0);
    const avgMargin = totalRev > 0 ? Math.max(0, grossProfit / totalRev * 100) : 0;
    const negotiationRate = state.negotiations.length
      ? state.negotiations.filter(n => n.decision === "ACCEPTED" || n.decision === "COUNTERED").length / state.negotiations.length * 100
      : 0;
    const upiShare = totalRev > 0
      ? state.orders.filter(order => order.paymentMode === "UPI").reduce((sum, order) => sum + order.total, 0) / totalRev * 100
      : 0;
    const categoryRevenue = new Map();
    for (const order of state.orders) {
      for (const item of order.items) {
        const product = state.inventory.find(p => p.id === item.productId || p.name === item.name);
        const category = product?.category || "Other";
        const value = Number(item.unitPrice || 0) * Number(item.quantity || 0);
        categoryRevenue.set(category, (categoryRevenue.get(category) || 0) + value);
      }
    }
    const categoryTotal = [...categoryRevenue.values()].reduce((sum, value) => sum + value, 0);
    const categoryRows = [...categoryRevenue.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([category, value]) => {
      const share = categoryTotal > 0 ? value / categoryTotal * 100 : 0;
      return `<div class="category-row"><div><strong>${escapeHtml(category)}</strong><span>₹${value.toLocaleString("en-IN")}</span></div><div class="progress-track"><i style="width:${share.toFixed(1)}%"></i></div><small>${share.toFixed(0)}%</small></div>`;
    }).join("") || `<div class="empty">Complete an order to see category revenue.</div>`;
    const lowStockCount = state.inventory.filter(product => product.stock < 15).length;
    const pendingPayments = state.orders.filter(order => order.paymentStatus === "PENDING").length;

    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Reports</div>
          <h1>Business overview</h1>
          <p>Calculated from the orders and inventory currently stored in this browser.</p>
        </div>
      </div>

      <div class="grid metrics" style="margin-bottom:20px;">
        <div class="card metric">
          <small>Total Revenue</small>
          <strong>₹${totalRev.toLocaleString("en-IN")}</strong>
          <span class="delta">Recorded counter volume</span>
        </div>
        <div class="card metric">
          <small>Avg Gross Margin</small>
          <strong>${avgMargin.toFixed(1)}%</strong>
          <span class="delta">Gross profit, excluding overhead</span>
        </div>
        <div class="card metric">
          <small>Bargain Win Rate</small>
          <strong>${negotiationRate.toFixed(1)}%</strong>
          <span class="delta">${state.negotiations.length} recorded negotiations</span>
        </div>
        <div class="card metric">
          <small>UPI vs Cash</small>
          <strong>${upiShare.toFixed(0)}% UPI</strong>
          <span class="delta">By recorded revenue</span>
        </div>
      </div>

      <div class="grid two">
        <div class="card">
          <div class="section-title">
            <h2>Revenue by category</h2>
          </div>
          <div class="category-list">${categoryRows}</div>
        </div>

        <div class="card">
          <div class="section-title">
            <h2>Operational checks</h2>
          </div>
          <div class="insight">
            <strong>${lowStockCount} low-stock items</strong>
            Review inventory before the next counter session. Stock is never reserved until checkout.
          </div>
          <div class="insight" style="border-left-color:var(--green2);background:var(--mint);">
            <strong>${pendingPayments} pending UPI payments</strong>
            Payment requests are not treated as collected revenue until the merchant confirms receipt.
          </div>
        </div>
      </div>
    `;
  }

  // AGENT ACTIVITY
  async function renderAgents() {
    appContainer.innerHTML = `
      <div class="page-head">
        <div><div class="eyebrow">Agent runtime</div><h1>Commerce agent team</h1><p>Language reasoning routes the request. Deterministic tools remain the authority for money, stock, and checkout.</p></div>
        <a href="#/voice" class="btn primary">Run an agent request</a>
      </div>
      <div class="agent-system card">
        <div class="agent-supervisor-card"><span class="agent-symbol">S</span><div><small>ORCHESTRATOR</small><strong>Supervisor agent</strong><p>Understands the request, selects one specialist, and records an auditable trace.</p></div><span class="badge">Active</span></div>
        <div class="agent-specialists">
          <div><span>SA</span><strong>Sales</strong><small>Cart and products</small></div>
          <div><span>NG</span><strong>Negotiation</strong><small>Offers and discounts</small></div>
          <div><span>IN</span><strong>Inventory</strong><small>Stock questions</small></div>
          <div><span>CR</span><strong>Credit</strong><small>Khata summaries</small></div>
          <div><span>CO</span><strong>Checkout</strong><small>Approval handoff</small></div>
        </div>
        <div class="agent-guardrail"><strong>Deterministic authority</strong><span>Margin policy · stock validation · checkout idempotency · merchant approval</span></div>
      </div>
      <div class="card agent-history-card">
        <div class="section-title"><div><h2>Recent runs</h2><small>Stored in SQLite for this merchant</small></div><span id="agentHistoryCount" class="badge">Loading</span></div>
        <div id="agentHistory"><div class="empty">Loading agent activity…</div></div>
      </div>
    `;
    try {
      const result = await apiGet("/api/agent/runs?limit=20");
      if (state.activeRoute !== "agents") return;
      const runs = result.runs || [];
      const count = document.getElementById("agentHistoryCount");
      if (count) count.textContent = `${runs.length} runs`;
      const history = document.getElementById("agentHistory");
      if (!history) return;
      history.innerHTML = runs.length ? `<div class="agent-history-list">${runs.map(run => `
        <div class="agent-history-row">
          <span class="agent-history-mark">${escapeHtml((run.agent || "A").slice(0, 2).toUpperCase())}</span>
          <div><strong>${escapeHtml((run.agent || "agent").replace(/^./, char => char.toUpperCase()))} agent</strong><small>${escapeHtml(run.message)}</small></div>
          <span class="agent-intent">${escapeHtml(run.intent.replaceAll("_", " "))}</span>
          <span class="agent-meta">${escapeHtml(run.source)} · ${run.latencyMs} ms<br>${new Date(run.createdAt).toLocaleString()}</span>
        </div>
      `).join("")}</div>` : `<div class="empty"><span class="big">✦</span>No agent runs yet. Open Voice sale and try “2 kg Ponni Rice”.</div>`;
    } catch (error) {
      const history = document.getElementById("agentHistory");
      if (history) history.innerHTML = `<div class="empty">Agent history unavailable: ${escapeHtml(error.message)}</div>`;
    }
  }

  // SETTINGS
  function renderSettings() {
    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">Settings</div>
          <h1>Store and integrations</h1>
          <p>Manage the merchant profile, pricing policy, language, and provider readiness.</p>
        </div>
      </div>

      <div class="card integration-panel">
        <div class="integration-head"><div><h2>Integration readiness</h2><p>Keys are detected server-side and never returned to the browser.</p></div><span class="badge pending">Local demo</span></div>
        <div class="integration-grid">
          <div class="integration-row"><span class="provider-mark">G</span><div><strong>Gnani Speech</strong><small>STT and TTS</small></div><span id="statusGnani" class="status-label">Checking…</span></div>
          <div class="integration-row"><span class="provider-mark">✦</span><div><strong>Gemini</strong><small>Language reasoning</small></div><span id="statusGemini" class="status-label">Checking…</span></div>
          <div class="integration-row"><span class="provider-mark">S</span><div><strong>SQLite</strong><small>Prototype database</small></div><span id="statusDatabase" class="status-label">Checking…</span></div>
          <div class="integration-row"><span class="provider-mark">J</span><div><strong>JWT login</strong><small>Local merchant access</small></div><span id="statusAuth" class="status-label">Checking…</span></div>
        </div>
        <p class="integration-note">Speech and translation run through the server so provider keys never reach the browser.</p>
      </div>

      <div class="settings-grid">
        <div class="card settings-menu">
          <button class="active">General & Profile</button>
          <button id="resetDemoBtn" style="color:var(--red);margin-top:20px;">↺ Reset Demo Data</button>
        </div>

        <div class="card">
          <form id="settingsForm">
            <h2 style="margin-top:0;">Merchant Profile</h2>
            <div class="fields">
              <div class="field full">
                <label>Business Name</label>
                <input type="text" id="setBusinessName" value="${state.settings.businessName}" required>
              </div>
              <div class="field full">
                <label>Location / Address</label>
                <input type="text" id="setLocation" value="${state.settings.location}" required>
              </div>
              <div class="field full">
                <label>Merchant UPI ID (VPA)</label>
                <input type="text" id="setUpiId" value="${state.settings.upiId}" required placeholder="merchant@upi">
                <small style="color:var(--muted);font-size:0.75rem;">Used to create a UPI payment request link; this does not verify payment</small>
              </div>
              <div class="field">
                <label>Default Gross Margin Floor (%)</label>
                <input type="number" id="setDefaultMargin" value="${state.settings.defaultMargin}" min="5" max="80" required>
              </div>
              <div class="field"><label>Merchant language</label><select id="setMerchantLanguage">${LANGUAGES.map(([code, english, native]) => `<option value="${code}" ${state.settings.merchantLanguage === code ? "selected" : ""}>${english} · ${native}</option>`).join("")}</select></div>
              <div class="field"><label>Default customer language</label><select id="setCustomerLanguage">${LANGUAGES.map(([code, english, native]) => `<option value="${code}" ${state.settings.customerLanguage === code ? "selected" : ""}>${english} · ${native}</option>`).join("")}</select></div>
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

    apiGet("/api/config/status")
      .then(result => {
        for (const [provider, configured] of Object.entries(result.configured || {})) {
          const target = document.getElementById(`status${provider[0].toUpperCase()}${provider.slice(1)}`);
          if (!target) continue;
          target.textContent = configured ? "Key detected" : "Not configured";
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
        state.settings.ttsEnabled = document.getElementById("setTts").checked;

        persist();
        showToast("Settings saved successfully!");
      });
    }

    const resetBtn = document.getElementById("resetDemoBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Reset all inventory, orders, and credit data to factory demo state?")) {
          state.inventory = [...DEFAULT_CATALOG];
          state.settings = { ...DEFAULT_SETTINGS };
          state.orders = [...DEFAULT_ORDERS];
          state.creditBook = [...DEFAULT_CREDIT_BOOK];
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

  // --- Initialize App ---
  let deferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const installBtn = document.getElementById("installBtn");
    if (installBtn) installBtn.hidden = false;
  });

  async function init() {
    // Mobile navigation toggle
    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.querySelector(".sidebar");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
      });
    }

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
    window.addEventListener("hashchange", renderRoute);

    // Restore a valid server session before showing the workspace.
    const existingToken = getAuthToken();
    if (existingToken) {
      try {
        const session = await apiGet("/api/auth/me");
        state.authenticated = true;
        state.authUser = session.user;
        await hydrateState();
      } catch {
        clearSession();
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
