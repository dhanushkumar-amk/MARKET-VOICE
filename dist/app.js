/**
 * MarketVoice AI — Multilingual Voice-First Commerce Client
 */
(function() {
  "use strict";

  // --- Default Initial Seed Data ---
  const DEFAULT_CATALOG = [
    { id: "prod-rice-ponni", name: "Ponni Rice", category: "Grains", unit: "kg", cost: 38, price: 52, marginPercent: 20, stock: 120, icon: "🌾", aliases: ["ponni rice", "ponni", "rice", "arisi", "chawal", "பொன்னி அரிசி", "பொன்னி", "அரிசி", "चावल"] },
    { id: "prod-oil-groundnut", name: "Groundnut Oil", category: "Oils", unit: "litre", cost: 145, price: 185, marginPercent: 18, stock: 45, icon: "🛢️", aliases: ["groundnut oil", "oil", "kadalai ennai", "ennai", "tel", "moongfali tel", "கடலை எண்ணெய்", "எண்ணெய்", "तेल"] },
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
    inventory: loadStorage("mv_inventory", DEFAULT_CATALOG),
    settings: loadStorage("mv_settings", DEFAULT_SETTINGS),
    orders: loadStorage("mv_orders", DEFAULT_ORDERS),
    creditBook: loadStorage("mv_credit", DEFAULT_CREDIT_BOOK),
    cart: [],
    discount: 0,
    evaluatedOffer: null,
    speakerMode: "customer", // "customer" or "merchant"
    isListening: false,
    activeRoute: "dashboard"
  };

  function loadStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn("Storage save failed", e);
    }
  }

  function persist() {
    saveStorage("mv_inventory", state.inventory);
    saveStorage("mv_settings", state.settings);
    saveStorage("mv_orders", state.orders);
    saveStorage("mv_credit", state.creditBook);
    updateHeader();
  }

  // --- API Helpers ---
  async function apiPost(endpoint, body, headers = {}) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Request failed" }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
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

  // --- Speech Recognition & Synthesis ---
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      state.isListening = true;
      updateMicUI(true);
    };

    recognition.onresult = event => {
      const transcript = event.results[0][0].transcript;
      handleVoiceTranscript(transcript);
    };

    recognition.onerror = event => {
      state.isListening = false;
      updateMicUI(false);
      showToast("Speech error: " + (event.error || "could not recognize"), "warn");
    };

    recognition.onend = () => {
      state.isListening = false;
      updateMicUI(false);
    };
  }

  function toggleSpeech() {
    if (!recognition) {
      showToast("Web Speech API not supported in this browser. Use Quick Chips or type command below.", "warn");
      return;
    }
    if (state.isListening) {
      recognition.stop();
    } else {
      recognition.lang = state.settings.primaryLanguage || "ta-IN";
      try {
        recognition.start();
      } catch (err) {
        console.warn("Speech start err", err);
      }
    }
  }

  function updateMicUI(listening) {
    const micBtn = document.getElementById("micBtn");
    const micLabel = document.getElementById("micLabel");
    if (micBtn) {
      micBtn.classList.toggle("listening", listening);
    }
    if (micLabel) {
      micLabel.textContent = listening ? "Listening... Speak now" : "Tap microphone to speak";
    }
  }

  function speak(text) {
    if (!state.settings.ttsEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = state.settings.primaryLanguage || "en-IN";
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  // --- Voice Intent Handler ---
  async function handleVoiceTranscript(rawText) {
    const transcriptEl = document.getElementById("transcriptText");
    if (transcriptEl) transcriptEl.textContent = `"${rawText}"`;

    try {
      // Send to server parse endpoint
      const parsed = await apiPost("/api/parse", { text: rawText, catalog: state.inventory });
      processIntent(parsed, rawText);
    } catch (e) {
      console.warn("Fallback to client parse", e);
      fallbackParse(rawText);
    }
  }

  function processIntent(parsed, rawText) {
    if (parsed.intent === "ADD_ITEM") {
      let addedNames = [];
      for (const item of parsed.items) {
        addItemToCart(item.product.id, item.quantity);
        addedNames.push(`${item.quantity} ${item.unit} ${item.product.name}`);
      }
      const msg = `Added: ${addedNames.join(", ")}`;
      showToast(msg);
      speak(msg);
      renderVoiceCart();
    } else if (parsed.intent === "NEGOTIATE") {
      handleNegotiationOffer(parsed.product, parsed.offerPrice);
    } else if (parsed.intent === "REMOVE_ITEM") {
      removeItemFromCart(parsed.product.id);
      const msg = `Removed ${parsed.product.name} from cart`;
      showToast(msg);
      speak(msg);
      renderVoiceCart();
    } else if (parsed.intent === "CLEAR_CART") {
      state.cart = [];
      state.discount = 0;
      state.evaluatedOffer = null;
      showToast("Cart cleared");
      speak("Cart cleared");
      renderVoiceCart();
    } else if (parsed.intent === "APPLY_DISCOUNT") {
      state.discount = Math.max(0, parsed.amount);
      const msg = `Applied discount of ₹${state.discount}`;
      showToast(msg);
      speak(msg);
      renderVoiceCart();
    } else if (parsed.intent === "CHECKOUT") {
      initiateCheckout(parsed.method || "UPI");
    } else {
      showToast(`Heard: "${rawText}" (Try: "2 kg Ponni rice" or click chips below)`);
    }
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
        const msg = `Offer ₹${proposedPrice} for ${product.name} accepted! Margin is safe at ${res.margin}%.`;
        showToast(msg);
        speak(msg);
      } else {
        const msg = `Customer offer ₹${proposedPrice} is below minimum floor ₹${res.minimumPrice}. Counter-offer ₹${res.counterOffer}.`;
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
      existing.lineTotal = Math.round(existing.quantity * unitPrice * 100) / 100;
    } else {
      state.cart.push({
        productId: product.id,
        name: product.name,
        unit: product.unit,
        unitPrice,
        cost: product.cost,
        quantity,
        lineTotal: Math.round(quantity * unitPrice * 100) / 100
      });
    }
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
    renderVoiceCart();
  }

  function removeItemFromCart(productId) {
    state.cart = state.cart.filter(c => c.productId !== productId);
    renderVoiceCart();
  }

  function getCartTotals() {
    const subtotal = Math.round(state.cart.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
    const safeDiscount = Math.min(state.discount, subtotal);
    const total = Math.round((subtotal - safeDiscount) * 100) / 100;
    return { subtotal, discount: safeDiscount, total };
  }

  // --- Checkout Flow ---
  async function initiateCheckout(paymentMode = "UPI") {
    if (!state.cart.length) {
      showToast("Cannot checkout an empty cart", "warn");
      return;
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
        upiUri,
        customerName: "Counter Sale"
      };

      state.orders.unshift(completedOrder);
      persist();

      // Reset cart
      state.cart = [];
      state.discount = 0;
      state.evaluatedOffer = null;

      // Show receipt modal
      showReceiptModal(completedOrder);
      showToast(`Order ${completedOrder.orderId} placed successfully!`);
      speak(`Order complete. Total amount ${completedOrder.total} rupees.`);
      renderVoiceCart();
    } catch (err) {
      showToast(`Checkout failed: ${err.message}`, "warn");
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
        <strong>₹${it.lineTotal || (it.unitPrice * it.quantity).toFixed(2)}</strong>
      </div>
    `).join("");

    const isUpi = order.paymentMode === "UPI" && order.upiUri;

    const qrSection = isUpi ? `
      <div class="qr" title="Scan to pay ₹${order.total}"></div>
      <p style="font-size:0.75rem;color:var(--muted);margin:6px 0 12px;">Scan with Google Pay, PhonePe, or Paytm</p>
      <div style="display:flex;gap:8px;justify-content:center;margin-bottom:15px;">
        <button id="copyUpiBtn" class="btn secondary" style="font-size:0.78rem;">Copy UPI Link</button>
        <a href="${order.upiUri}" class="btn orange" style="font-size:0.78rem;">Open in UPI App</a>
      </div>
    ` : `
      <div style="margin:20px 0;padding:12px;background:var(--mint);border-radius:10px;color:var(--green);font-weight:700;">
        Paid via ${order.paymentMode} · ₹${order.total}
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
        <div class="receipt-total">₹${order.total}</div>
        ${qrSection}
        <div class="form-actions" style="justify-content:center;">
          <button class="btn secondary" data-close>Close</button>
          <button class="btn primary" id="printReceiptBtn">🖨 Print / WhatsApp</button>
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
    const hash = window.location.hash.slice(2) || "dashboard";
    const route = hash.split("?")[0] || "dashboard";
    updateNav(route);

    if (route === "dashboard") renderDashboard();
    else if (route === "voice") renderVoiceSale();
    else if (route === "inventory") renderInventory();
    else if (route === "orders") renderOrders();
    else if (route === "credit") renderCreditBook();
    else if (route === "analytics") renderAnalytics();
    else if (route === "settings") renderSettings();
    else renderDashboard();
  }

  // 1. DASHBOARD
  function renderDashboard() {
    const todaySales = state.orders.reduce((sum, o) => sum + o.total, 0);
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
          <div class="eyebrow">STORE INTELLIGENCE & VOICE SALE</div>
          <h1>${state.settings.businessName}</h1>
          <p>Voice commerce active in ${state.settings.primaryLanguage === "ta-IN" ? "Tamil" : "Multilingual"} · ${state.orders.length} orders recorded</p>
        </div>
        <a href="#/voice" class="btn orange"><span>◉</span> Start Voice Sale</a>
      </div>

      <div class="grid metrics" style="margin-bottom:20px;">
        <div class="card metric">
          <small>Today's Sales</small>
          <strong>₹${todaySales.toLocaleString("en-IN")}</strong>
          <span class="delta">↑ +18% vs avg</span>
        </div>
        <div class="card metric">
          <small>Voice Orders</small>
          <strong>${state.orders.length}</strong>
          <span class="delta">100% processed</span>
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
        <h2 style="margin:0 0 8px;">Voice-First Commerce for Indian Kiranas</h2>
        <p>MarketVoice AI listens to customer queries and merchant voice inputs in Tamil, Hindi, or English, calculates safe bargain margins without losing profit, and generates instant UPI QR payments.</p>
        <div class="hero-actions">
          <a href="#/voice" class="btn primary">Start Voice Sale Now</a>
          <a href="#/inventory" class="btn secondary">View Inventory Stock</a>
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
    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">HANDS-FREE COUNTER</div>
          <h1>Voice Sale Counter</h1>
          <p>Speak customer orders, negotiate margins dynamically, and checkout with UPI.</p>
        </div>
        <div style="display:flex;gap:10px;">
          <button id="clearCartBtn" class="btn secondary">Clear Cart</button>
        </div>
      </div>

      <div class="voice-layout">
        <!-- Voice Stage -->
        <div class="voice-stage">
          <div class="language-row">
            <div class="lang-pill">
              Lang: <strong>${state.settings.primaryLanguage === "ta-IN" ? "Tamil (தமிழ்)" : state.settings.primaryLanguage === "hi-IN" ? "Hindi (हिन्दी)" : "English (Indian)"}</strong>
            </div>
            <div class="lang-pill">
              Speech Engine: <strong>Browser Voice API</strong>
            </div>
          </div>

          <div class="speaker-toggle">
            <button id="spkCustomer" class="${state.speakerMode === "customer" ? "active" : ""}">Customer Query / Offer</button>
            <button id="spkMerchant" class="${state.speakerMode === "merchant" ? "active" : ""}">Merchant Quick Add</button>
          </div>

          <div class="mic-zone">
            <button id="micBtn" class="mic ${state.isListening ? "listening" : ""}" title="Click to speak">🎤</button>
            <div class="mic-label" id="micLabel">${state.isListening ? "Listening... Speak now" : "Tap microphone to speak"}</div>
            <div class="mic-sub">Speak items, quantities, or bargain offers in Tamil, Hindi, or English</div>
            <div class="wave">
              <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
          </div>

          <div class="transcript">
            <small>Live Speech Transcript / Parsed Intent</small>
            <span id="transcriptText">"Tap mic and say '2 kg Ponni Rice' or click quick chips below"</span>
          </div>

          <div class="quick-chips">
            <button data-chip="2 kg Ponni Rice">🌾 2 kg Ponni Rice</button>
            <button data-chip="1 litre Groundnut Oil">🛢️ 1L Oil</button>
            <button data-chip="1 packet Tata Salt">🧂 Tata Salt</button>
            <button data-chip="Customer says rice for 45">💬 Bargain: Rice for ₹45</button>
            <button data-chip="Toor Dal for 120">💬 Offer: Dal for ₹120</button>
            <button data-chip="Discount 15 rupees">🏷️ Discount ₹15</button>
            <button data-chip="Clear cart">🗑️ Clear cart</button>
            <button data-chip="Checkout UPI">📱 Complete UPI</button>
          </div>
        </div>

        <!-- Cart Panel -->
        <div class="card cart-panel">
          <div class="section-title">
            <h2>Current Bill</h2>
            <span id="cartCountBadge" class="badge">${state.cart.length} items</span>
          </div>
          <div id="cartList" class="cart-list"></div>
          <div id="negotiationArea"></div>
          <div id="cartTotals" class="cart-totals"></div>
          <div style="margin-top:15px;display:flex;flex-direction:column;gap:8px;">
            <button id="payUpiBtn" class="btn orange" style="width:100%;font-size:1.05rem;">📱 Pay via UPI / QR</button>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button id="payCashBtn" class="btn secondary">💵 Cash</button>
              <button id="payKhataBtn" class="btn secondary">📖 Add to Khata</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Wire Voice buttons
    const micBtn = document.getElementById("micBtn");
    if (micBtn) micBtn.addEventListener("click", toggleSpeech);

    const clearCartBtn = document.getElementById("clearCartBtn");
    if (clearCartBtn) clearCartBtn.addEventListener("click", () => {
      state.cart = [];
      state.discount = 0;
      state.evaluatedOffer = null;
      renderVoiceCart();
    });

    const spkCustomer = document.getElementById("spkCustomer");
    const spkMerchant = document.getElementById("spkMerchant");
    if (spkCustomer && spkMerchant) {
      spkCustomer.addEventListener("click", () => {
        state.speakerMode = "customer";
        spkCustomer.classList.add("active");
        spkMerchant.classList.remove("active");
      });
      spkMerchant.addEventListener("click", () => {
        state.speakerMode = "merchant";
        spkMerchant.classList.add("active");
        spkCustomer.classList.remove("active");
      });
    }

    // Quick chips
    document.querySelectorAll(".quick-chips button").forEach(btn => {
      btn.addEventListener("click", () => {
        const text = btn.dataset.chip;
        handleVoiceTranscript(text);
      });
    });

    // Checkout buttons
    const payUpiBtn = document.getElementById("payUpiBtn");
    if (payUpiBtn) payUpiBtn.addEventListener("click", () => initiateCheckout("UPI"));

    const payCashBtn = document.getElementById("payCashBtn");
    if (payCashBtn) payCashBtn.addEventListener("click", () => initiateCheckout("Cash"));

    const payKhataBtn = document.getElementById("payKhataBtn");
    if (payKhataBtn) payKhataBtn.addEventListener("click", initiateKhataCheckout);

    renderVoiceCart();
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
          <span class="big">🛒</span>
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
        <div class="product-icon" style="font-size:1.1rem;">${item.name.toLowerCase().includes("rice") ? "🌾" : item.name.toLowerCase().includes("oil") ? "🛢️" : item.name.toLowerCase().includes("dal") ? "🥣" : "📦"}</div>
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
              Customer offered <strong>₹${off.offer}</strong> for <strong>${off.product.name}</strong> (Floor: ₹${off.minimumPrice}).
              Profit: <strong>₹${off.profit}</strong> (${off.margin}% margin).
            </p>
            <div style="display:flex;gap:6px;">
              <button id="acceptOfferBtn" class="btn primary" style="padding:5px 9px;font-size:0.72rem;">Accept ₹${off.offer}</button>
              <button id="counterOfferBtn" class="btn secondary" style="padding:5px 9px;font-size:0.72rem;">Counter ₹${off.counterOffer}</button>
              <button id="dismissOfferBtn" class="btn danger" style="padding:5px 9px;font-size:0.72rem;">Dismiss</button>
            </div>
          </div>
        `;

        document.getElementById("acceptOfferBtn")?.addEventListener("click", () => {
          addItemToCart(off.product.id, 1, off.offer);
          state.evaluatedOffer = null;
          showToast(`Applied agreed price ₹${off.offer} for ${off.product.name}`);
          renderVoiceCart();
        });

        document.getElementById("counterOfferBtn")?.addEventListener("click", () => {
          addItemToCart(off.product.id, 1, off.counterOffer);
          state.evaluatedOffer = null;
          showToast(`Applied counter-offer ₹${off.counterOffer} for ${off.product.name}`);
          speak(`Counter offer of ${off.counterOffer} rupees added to bill`);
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
    const avgMargin = 21.4;

    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">AI PROFIT & MARGIN METRICS</div>
          <h1>Business Analytics</h1>
          <p>Voice-assisted bargaining win rates and inventory profitability analysis.</p>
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
          <strong>${avgMargin}%</strong>
          <span class="delta">Safeguarded by floor formula</span>
        </div>
        <div class="card metric">
          <small>Bargain Win Rate</small>
          <strong>88.4%</strong>
          <span class="delta">Accepted counter-offers</span>
        </div>
        <div class="card metric">
          <small>UPI vs Cash</small>
          <strong>67% UPI</strong>
          <span class="delta">33% Cash & Khata</span>
        </div>
      </div>

      <div class="grid two">
        <div class="card">
          <div class="section-title">
            <h2>Category Revenue Contribution</h2>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px;">
            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:0.85rem;">
                <strong>Grains & Rice</strong><span>45%</span>
              </div>
              <div style="height:8px;background:var(--paper);border-radius:4px;overflow:hidden;">
                <div style="width:45%;height:100%;background:var(--green2);"></div>
              </div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:0.85rem;">
                <strong>Edible Oils</strong><span>28%</span>
              </div>
              <div style="height:8px;background:var(--paper);border-radius:4px;overflow:hidden;">
                <div style="width:28%;height:100%;background:var(--orange);"></div>
              </div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:0.85rem;">
                <strong>Pulses & Dal</strong><span>18%</span>
              </div>
              <div style="height:8px;background:var(--paper);border-radius:4px;overflow:hidden;">
                <div style="width:18%;height:100%;background:var(--green);"></div>
              </div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:0.85rem;">
                <strong>Spices & Essentials</strong><span>9%</span>
              </div>
              <div style="height:8px;background:var(--paper);border-radius:4px;overflow:hidden;">
                <div style="width:9%;height:100%;background:var(--muted);"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="section-title">
            <h2>AI Margin Recommendations</h2>
          </div>
          <div class="insight">
            <strong>Optimal Floor Margin: Ponni Rice</strong>
            Customer bargaining requests spike on 25kg and 5kg bags. Recommend maintaining floor margin at 16% (Floor: ₹45.20) to maximize volume without losing gross profit.
          </div>
          <div class="insight" style="border-left-color:var(--green2);background:var(--mint);">
            <strong>Voice Ordering Speed</strong>
            Voice sales are processed 2.8x faster than traditional manual point-of-sale key entry during evening peak rush hours.
          </div>
        </div>
      </div>
    `;
  }

  // 7. SETTINGS
  function renderSettings() {
    appContainer.innerHTML = `
      <div class="page-head">
        <div>
          <div class="eyebrow">CONFIGURATION</div>
          <h1>Store Settings & Voice Preferences</h1>
          <p>Merchant profile, UPI VPA configuration, default margin policy, and language selection.</p>
        </div>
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
                <small style="color:var(--muted);font-size:0.75rem;">Used to encode instant QR codes and UPI links</small>
              </div>
              <div class="field">
                <label>Default Gross Margin Floor (%)</label>
                <input type="number" id="setDefaultMargin" value="${state.settings.defaultMargin}" min="5" max="80" required>
              </div>
              <div class="field">
                <label>Primary Speech Language</label>
                <select id="setLanguage">
                  <option value="ta-IN" ${state.settings.primaryLanguage === "ta-IN" ? "selected" : ""}>Tamil (ta-IN)</option>
                  <option value="hi-IN" ${state.settings.primaryLanguage === "hi-IN" ? "selected" : ""}>Hindi (hi-IN)</option>
                  <option value="te-IN" ${state.settings.primaryLanguage === "te-IN" ? "selected" : ""}>Telugu (te-IN)</option>
                  <option value="kn-IN" ${state.settings.primaryLanguage === "kn-IN" ? "selected" : ""}>Kannada (kn-IN)</option>
                  <option value="en-IN" ${state.settings.primaryLanguage === "en-IN" ? "selected" : ""}>English - Indian (en-IN)</option>
                </select>
              </div>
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

    const form = document.getElementById("settingsForm");
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        state.settings.businessName = document.getElementById("setBusinessName").value.trim();
        state.settings.location = document.getElementById("setLocation").value.trim();
        state.settings.upiId = document.getElementById("setUpiId").value.trim();
        state.settings.defaultMargin = parseFloat(document.getElementById("setDefaultMargin").value);
        state.settings.primaryLanguage = document.getElementById("setLanguage").value;
        state.settings.ttsEnabled = document.getElementById("setTts").checked;

        persist();
        showToast("Settings saved successfully!");
      });
    }

    const resetBtn = document.getElementById("resetDemoBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Reset all inventory, orders, and credit data to factory demo state?")) {
          localStorage.clear();
          state.inventory = [...DEFAULT_CATALOG];
          state.settings = { ...DEFAULT_SETTINGS };
          state.orders = [...DEFAULT_ORDERS];
          state.creditBook = [...DEFAULT_CREDIT_BOOK];
          state.cart = [];
          state.discount = 0;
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
        <p>When an order is confirmed, MarketVoice generates an authenticated UPI payment QR code with exact amount and merchant details.</p>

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
  function init() {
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

    // Router hash change listener
    window.addEventListener("hashchange", renderRoute);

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
