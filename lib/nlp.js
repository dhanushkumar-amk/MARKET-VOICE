"use strict";

const DEFAULT_CATALOG = [
  {
    id: "prod-rice-ponni",
    name: "Ponni Rice",
    category: "Grains",
    unit: "kg",
    cost: 38,
    price: 52,
    marginPercent: 20,
    stock: 120,
    icon: "🌾",
    aliases: ["ponni rice", "ponni", "rice", "arisi", "chawal", "பொன்னி அரிசி", "பொன்னி", "அரிசி", "चावल"]
  },
  {
    id: "prod-oil-groundnut",
    name: "Groundnut Oil",
    category: "Oils",
    unit: "litre",
    cost: 145,
    price: 185,
    marginPercent: 18,
    stock: 45,
    icon: "🛢️",
    aliases: ["groundnut oil", "peanut oil", "kadalai ennai", "moongfali tel", "கடலை எண்ணெய்", "मूंगफली का तेल", "వేరుశెనగ నూనె", "ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ", "നിലക്കടല എണ്ണ"]
  },
  {
    id: "prod-oil-coconut",
    name: "Coconut Oil",
    category: "Oils",
    unit: "litre",
    cost: 168,
    price: 210,
    marginPercent: 18,
    stock: 32,
    icon: "🥥",
    aliases: ["coconut oil", "thengai ennai", "tengai ennai", "nariyal tel", "தேங்காய் எண்ணெய்", "தெங்காய் எண்ணெய்", "नारियल तेल", "కొబ్బరి నూనె", "ತೆಂಗಿನ ಎಣ್ಣೆ", "വെളിച്ചെണ്ണ", "নারকেল তেল", "નાળિયેર તેલ", "ਨਾਰੀਅਲ ਤੇਲ"]
  },
  {
    id: "prod-dal-toor",
    name: "Toor Dal",
    category: "Pulses",
    unit: "kg",
    cost: 110,
    price: 145,
    marginPercent: 20,
    stock: 60,
    icon: "🥣",
    aliases: ["toor dal", "dal", "thuvaram paruppu", "paruppu", "arhar dal", "துவரம் பருப்பு", "பருப்பு", "दाल"]
  },
  {
    id: "prod-salt-tata",
    name: "Tata Salt",
    category: "Spices & Essentials",
    unit: "packet",
    cost: 21,
    price: 28,
    marginPercent: 15,
    stock: 80,
    icon: "🧂",
    aliases: ["tata salt", "salt", "uppu", "namak", "டாடா உப்பு", "உப்பு", "नमक"]
  },
  {
    id: "prod-atta-ashirvaad",
    name: "Aashirvaad Atta",
    category: "Flours",
    unit: "kg",
    cost: 210,
    price: 260,
    marginPercent: 16,
    stock: 35,
    icon: "🌾",
    aliases: ["aashirvaad atta", "atta", "wheat flour", "godhumai maavu", "maavu", "ஆசீர்வாத் கோதுமை மாவு", "கோதுமை மாவு", "आटा"]
  },
  {
    id: "prod-sugar",
    name: "Refined Sugar",
    category: "Essentials",
    unit: "kg",
    cost: 36,
    price: 46,
    marginPercent: 18,
    stock: 90,
    icon: "🍬",
    aliases: ["sugar", "sarkkarai", "cheeni", "சர்க்கரை", "சீனி", "चीनी"]
  },
  {
    id: "prod-tea-chakra",
    name: "Chakra Gold Tea",
    category: "Beverages",
    unit: "packet",
    cost: 85,
    price: 105,
    marginPercent: 16,
    stock: 50,
    icon: "☕",
    aliases: ["chakra gold tea", "tea", "chai", "theneer", "chaya", "தேயிலை", "டீத்தூள்", "चाय"]
  },
  {
    id: "prod-cardamom",
    name: "Green Cardamom",
    category: "Spices",
    unit: "packet",
    cost: 75,
    price: 110,
    marginPercent: 28,
    stock: 25,
    icon: "🌿",
    aliases: ["cardamom", "elachi", "yelakkai", "elaichi", "ஏலக்காய்", "इलायची"]
  }
];

const NUMBER_WORDS = {
  // English
  "half": 0.5, "quarter": 0.25, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5,
  "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10,
  // Tamil transliterated & Tamil script
  "onnu": 1, "rendu": 2, "moonu": 3, "naalu": 4, "anju": 5, "aaru": 6, "ezhu": 7, "ettu": 8, "ombodhu": 9, "pathu": 10,
  "arai": 0.5, "kaal": 0.25, "mukaal": 0.75, "ondrarai": 1.5, "rendarai": 2.5,
  "ஒரு": 1, "ஒன்று": 1, "இரண்டு": 2, "மூன்று": 3, "நான்கு": 4, "ஐந்து": 5,
  "அரை": 0.5, "கால்": 0.25, "முக்கால்": 0.75, "ஒன்றரை": 1.5,
  // Hindi transliterated & Hindi script
  "ek": 1, "do": 2, "teen": 3, "chaar": 4, "paanch": 5, "chhe": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10,
  "aadha": 0.5, "paav": 0.25, "dedh": 1.5, "dhai": 2.5,
  "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "आधा": 0.5, "पाव": 0.25, "डेढ़": 1.5, "ढाई": 2.5
};

function normalizeText(value) {
  return String(value || "").toLocaleLowerCase().normalize("NFKC").replace(/[.,!?;:()[\]{}"']/g, " ").replace(/\s+/g, " ").trim();
}

const genericPulseAliases = new Set(["dal", "paruppu", "பருப்பு", "दाल"]);

function resolveProduct(query, catalog = DEFAULT_CATALOG) {
  const q = normalizeText(query);
  if (!q) return null;

  // Prefer exact product names and aliases.
  for (const item of catalog) {
    const aliases = [item.name, ...(item.aliases || [])].map(normalizeText).filter(Boolean);
    if (!genericPulseAliases.has(q) && aliases.includes(q)) return { status: "matched", product: item, alias: q, confidence: 1 };
  }

  // Match the longest explicit alias contained in a sentence. Single generic
  // category words are deliberately not aliases, so "oil" never guesses a type.
  const candidates = [];
  for (const item of catalog) {
    for (const rawAlias of [item.name, ...(item.aliases || [])]) {
      const alias = normalizeText(rawAlias);
      if (!genericPulseAliases.has(alias) && alias.length >= 3 && q.includes(alias)) candidates.push({ product: item, alias, confidence: 0.98 });
    }
  }
  if (!candidates.length) return { status: "not_found", product: null, confidence: 0 };
  candidates.sort((a, b) => b.alias.length - a.alias.length);
  const longest = candidates[0].alias.length;
  const topProducts = [...new Map(candidates.filter(item => item.alias.length === longest).map(item => [item.product.id, item])).values()];
  if (topProducts.length > 1) return { status: "ambiguous", product: null, candidates: topProducts.map(item => item.product), confidence: 0 };
  return { status: "matched", ...topProducts[0] };
}

function matchProduct(query, catalog = DEFAULT_CATALOG) {
  const resolved = resolveProduct(query, catalog);
  return resolved?.status === "matched" ? resolved.product : null;
}

function parseQuantity(text) {
  const str = String(text || "").toLowerCase();

  // Pattern: digit or decimal optionally followed by unit
  const numMatch = str.match(/(\d+(?:\.\d+)?)\s*(kg|kilo|kilogram|packet|pkt|pouch|litre|liter|ltr|l|gram|g|gm|box)?/);
  if (numMatch) {
    let val = parseFloat(numMatch[1]);
    const unit = numMatch[2] || "";
    // If unit is gram, convert to kg fraction if > 10 (e.g., 500g -> 0.5 kg)
    if (unit === "gram" || unit === "g" || unit === "gm") {
      val = val >= 50 ? val / 1000 : val;
    }
    return { quantity: val, unit: unit || "unit" };
  }

  // Word-based number
  const tokens = normalizeText(str).split(" ");
  for (const [word, num] of Object.entries(NUMBER_WORDS)) {
    if (tokens.includes(normalizeText(word))) {
      return { quantity: num, unit: "unit" };
    }
  }

  return { quantity: 1, unit: "unit" };
}

function parseVoiceInput(input, catalog = DEFAULT_CATALOG) {
  const text = String(input || "").trim();
  if (!text) return { intent: "UNKNOWN", text };

  const lower = text.toLowerCase();

  // 1. CLEAR CART INTENT
  if (/clear|empty|reset|எல்லாம் எடு|खाली करो/i.test(lower) && /cart|bill|பில்|கூடை/i.test(lower)) {
    return { intent: "CLEAR_CART", text };
  }

  // 2. CHECKOUT INTENT
  if (/checkout|complete|bill podu|bill pannu|பில் போடு|bill generate|qr code|make payment|upi pay/i.test(lower)) {
    const isUpi = /upi|qr|online|gpay|phonepe/i.test(lower);
    return { intent: "CHECKOUT", method: isUpi ? "UPI" : "CASH", text };
  }

  // 3. DISCOUNT INTENT
  const discountMatch = lower.match(/(?:discount|kam|off|குறை|தள்ளுபடி)\s*(?:of|₹|rs)?\s*(\d+(?:\.\d+)?)/i) ||
                        lower.match(/(\d+(?:\.\d+)?)\s*(?:rupees|rs|ரூபாய்)?\s*(?:discount|off|குறை)/i);
  if (discountMatch) {
    const amount = parseFloat(discountMatch[1]);
    return { intent: "APPLY_DISCOUNT", amount, text };
  }

  // 4. NEGOTIATE / BARGAIN INTENT
  // E.g. "Customer says rice for 45", "Can you give 40 for dal", "45 ரூபாய் அரிசி"
  const isNegotiation = /customer|offer|give at|give for|bargain|counter|கேக்குறாங்க|தரேன்னு|ரெடி/i.test(lower);
  const offerPriceMatch = lower.match(/(?:for|at|ரூபாய்க்கு|₹|rs\.?)\s*(\d+(?:\.\d+)?)/i) ||
                          lower.match(/(\d+(?:\.\d+)?)\s*(?:rupees|rs|ரூபாய்)/i);

  if ((isNegotiation || offerPriceMatch) && matchProduct(lower, catalog)) {
    const matched = matchProduct(lower, catalog);
    const offerPrice = offerPriceMatch ? parseFloat(offerPriceMatch[1]) : null;

    if (offerPrice && (isNegotiation || offerPrice < matched.price)) {
      return {
        intent: "NEGOTIATE",
        product: matched,
        offerPrice,
        text
      };
    }
  }

  // 5. REMOVE ITEM INTENT
  if (/remove|delete|வேண்டாம்|நீக்கு|hatao/i.test(lower)) {
    const matched = matchProduct(lower, catalog);
    if (matched) {
      return { intent: "REMOVE_ITEM", product: matched, text };
    }
  }

  // 6. ADD ITEM INTENT (Check if single or multi-item phrase)
  // Check for conjunctions like "and", "மற்றும்", "aur", ","
  const segments = text.split(/\s+(?:and|plus|மற்றும்|aur|और|மற்றும்)\s+|,\s*/i);
  const itemsToAdd = [];
  const unresolved = [];

  for (const seg of segments) {
    const product = matchProduct(seg, catalog);
    if (product) {
      const { quantity, unit } = parseQuantity(seg);
      itemsToAdd.push({
        product,
        quantity,
        unit: unit !== "unit" ? unit : product.unit,
        text: seg.trim()
      });
    } else if (seg.trim() && /\d|\b(?:kg|litre|liter|kilo|packet|dal|oil)\b|கிலோ|லிட்டர்/i.test(seg)) {
      unresolved.push({ text: seg.trim(), ...parseQuantity(seg) });
    }
  }

  if (itemsToAdd.length > 0) {
    return {
      intent: "ADD_ITEM",
      items: itemsToAdd,
      unresolved,
      text
    };
  }

  return { intent: "UNKNOWN", text, unresolved };
}

module.exports = {
  DEFAULT_CATALOG,
  NUMBER_WORDS,
  normalizeText,
  resolveProduct,
  matchProduct,
  parseQuantity,
  parseVoiceInput
};
