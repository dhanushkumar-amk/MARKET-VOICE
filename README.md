# MarketVoice AI

**Speak locally. Sell universally.**

MarketVoice AI is a **multilingual, voice-first commerce copilot for Indian kirana stores and street merchants**. A customer and merchant can speak different Indian languages—MarketVoice transcribes both turns with **Gnani AI**, translates between them with **Gemini** (with **OpenRouter** fallback), resolves confirmed product requests against a **159-item catalog**, enforces **deterministic margin floors** during bargaining, and prepares a safe physical-store bill with **SQLite** persistence. The merchant always retains final approval before any item or discount changes the bill.

---

## Demo & Pitch

![MarketVoice Counter UI](docs/media/marketvoice-counter.png)

- **Live App:** [https://marketvoice-api.onrender.com](https://marketvoice-api.onrender.com) | **Landing Page:** [/landing.html](https://marketvoice-api.onrender.com/landing.html)
- **YouTube Demo:** [https://youtu.be/ud89DoS8wss](https://youtu.be/ud89DoS8wss)
- **Local Video:** [marketvoice-demo-3min.mp4](docs/media/marketvoice-demo-3min.mp4) | [MarketVoice.mp4](docs/media/MarketVoice.mp4)
- **Pitch Deck:** [MarketVoice Pitch (PDF)](docs/marketvoice-pitch.pdf) | [Interactive HTML Deck](docs/pitch-deck.html)

---

## The Problem

In India, customers and shopkeepers often speak different languages—even when standing at the exact same counter. A customer might ask for groceries in Tamil, Hindi, or Telugu while the merchant is more comfortable in another language.

In a busy neighborhood kirana store, even a small misunderstanding about a **product, quantity, or price** slows down the queue. At the same time, the merchant has to juggle:
- Preparing accurate bills without manual calculation errors
- Protecting profit margins during verbal price bargaining
- Tracking remaining stock and customer credit (*khata*) while helping the next person

## Our Solution

**MarketVoice AI** bridges the counter language gap with a **voice-first, multilingual point-of-sale app** built for Indian neighborhood shops:
1. **Speak Naturally in 10 Indian Languages:** Customer and seller each use their preferred language; Gnani STT/TTS and Gemini/OpenRouter translation bridge both sides in real time.
2. **Smart Extraction + Merchant Approval:** The commerce agent extracts exact products and quantities, flags any unclear item for one-tap clarification, and **never** alters the bill until the merchant clicks **Confirm & add**.
3. **Complete Store Operations in One Place:** Enforces deterministic margin floors during bargaining, generates digital receipts and UPI payment requests, updates inventory atomically, and tracks customer credit in SQLite.

---

## Key Capabilities

- **Bilingual Voice Bridge (10 Indian Languages):** Independent merchant and customer language selectors powered by Gnani STT/TTS and Gemini/OpenRouter translation, with a typed command fallback for noisy counters.
- **Agent Supervisor + Deterministic Guardrails:** Gemini routes sales, negotiation, inventory, translation, and credit-summary intents (with OpenRouter and deterministic fallbacks), while server-side rules remain authoritative for pricing, gross-margin floors, stock checks, and idempotent checkout.
- **Margin-Safe Bargaining:** Evaluates customer offers against `ceil_to_paise(cost / (1 - margin_percent / 100))` and generates safe counteroffers without exposing private cost or margin data to the customer.
- **Physical-Store Checkout & Credit Book:** Supports Cash, UPI request URI generation (explicitly marked as unverified until manual confirmation), and Credit Book accounts with repayment tracking.
- **Installable PWA & Zero-Dependency Runtime:** Built on Node.js 22+ built-in `http` and `node:sqlite`, with a vanilla HTML/CSS/JS PWA (`public/`) that installs on phones and tablets.
- **Protected Merchant Sessions:** Signed HS256 JWT authentication, scoped SQLite state, and auditable agent run history.

---

## Architecture

![MarketVoice AI — System Architecture](docs/media/architecture-sketch.jpg)

### Sale Lifecycle

![MarketVoice AI — Sale Lifecycle](docs/media/sale-lifecycle-sketch.jpg)

---

## Run Locally

### Option 1: Node.js (22 or newer)

```powershell
npm test
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) and sign in with the default local demo account:

```text
Email:    merchant@marketvoice.local
Password: marketvoice-demo
```

> Change `AUTH_EMAIL`, `AUTH_PASSWORD`, and `JWT_SECRET` in `.env` before sharing or deploying.

### Try These Counter Flows
1. Set merchant and customer languages independently (e.g., Tamil and Hindi).
2. Enter or speak `मुझे दो किलो पोन्नी चावल चाहिए` -> review detected `2 kg Ponni Rice` -> click **Confirm & add**.
3. Try `ஒரு லிட்டர் தேங்காய் எண்ணெய்` to verify exact Tamil Coconut Oil matching.
4. Test margin protection with `Can you give Ponni Rice for 45 rupees?`.
5. Complete checkout with **Cash**, **UPI request**, or **Credit sale**, then check **Inventory**, **Orders**, and **Credit book**.

### Option 2: Docker Compose (Zero-Secret Start)

```powershell
docker compose up -d --build --wait
```

If port `3000` is already in use on your machine, run on port `3001`:

```powershell
$env:MARKETVOICE_PORT="3001"
docker compose up -d --build --wait
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) (or `http://127.0.0.1:3001`). SQLite data persists in the `marketvoice-data` Docker volume, and the app starts cleanly with zero required secret keys.

> **Live & Judge Login:** Email `merchant@marketvoice.local` · Local/Docker password `marketvoice-demo` · Live link password `MarketVoice@2026` (all copyable on the sign-in screen).

---

## Deploy (Render Backend + Vercel Frontend)

MarketVoice is pre-configured for split deployment using [render.yaml](render.yaml) (Node.js API) and [vercel.json](vercel.json) (static PWA with `/api/*` rewrite to Render so requests stay same-origin).

### 1. Deploy the Backend on Render
1. In **Render Dashboard** -> **New** -> **Blueprint**, connect `dhanushkumar-amk/MARKET-VOICE` on branch `main`.
2. Set your production environment variables in Render:
   - `AUTH_EMAIL` and a strong `AUTH_PASSWORD` (required when `APP_ENV=production`)
   - `JWT_SECRET` (auto-generated by `render.yaml`, or 32+ random characters)
   - `GEMINI_API_KEY` / `GOOGLE_API_KEY`, `OPENROUTER_API_KEY`, `GNANI_API_KEY` (as available)
3. Copy your live Render URL (e.g., `https://marketvoice-api.onrender.com`).

> **SQLite Persistence Note:** Render's free tier uses an ephemeral filesystem. For persistent SQLite across redeploys, attach a Render Disk at `/app/data` and set `SQLITE_PATH=/app/data/marketvoice.sqlite`.

### 2. Deploy the Frontend on Vercel

Run the deployment script from the project root:

```powershell
.\scripts\deploy.ps1 -RenderUrl "https://YOUR-RENDER-SERVICE.onrender.com"
```

Or in Bash:

```bash
RENDER_URL="https://YOUR-RENDER-SERVICE.onrender.com" ./scripts/deploy.sh
```

The script runs `npm run check` and `npm test`, updates `vercel.json` with your Render backend URL, checks `/api/health`, and deploys `public/` to Vercel production.

---

## Environment Variables

Documented in [.env.example](.env.example):

| Variable | Purpose | Default / Example |
|---|---|---|
| `PORT` / `HOST` | Server bind port and host | `3000` / `127.0.0.1` (`0.0.0.0` in cloud) |
| `APP_ENV` | Runtime mode (`development` or `production`) | `development` |
| `AUTH_EMAIL` / `AUTH_PASSWORD` | Merchant login credentials | `merchant@marketvoice.local` |
| `JWT_SECRET` | HS256 signing secret (32+ chars in prod) | Local dev secret |
| `SQLITE_PATH` | SQLite database file path | `./data/marketvoice.sqlite` |
| `GEMINI_API_KEY` | Primary Gemini intent & translation key | Optional |
| `GEMINI_MODEL` | Gemini model ID | `gemini-2.5-flash` |
| `OPENROUTER_API_KEY` | Fallback LLM provider key | Optional |
| `OPENROUTER_MODEL` | OpenRouter model ID | `openrouter/free` |
| `GNANI_API_KEY` | Gnani STT & TTS API key | Optional |
| `FRONTEND_URL` | Deployed frontend origin | `http://127.0.0.1:3000` |

---

## Project Structure & Scripts

```text
├── server.js              # Node HTTP API, JWT auth, static PWA server
├── lib/
│   ├── agent.js           # Commerce supervisor (Gemini + OpenRouter + deterministic)
│   ├── commerce.js        # Margin floors, cart totals, UPI URI, checkout
│   ├── gnani.js           # Gnani STT & TTS adapters
│   ├── nlp.js             # Multilingual product & quantity parser
│   ├── storage.js         # Built-in node:sqlite persistence
│   └── translate.js       # 10-language translation with fallback
├── public/                # Zero-dependency PWA (HTML, CSS, JS, SW, manifest)
├── tests/                 # Unit, API, and Playwright E2E tests
├── scripts/               # deploy.ps1 & deploy.sh (Render + Vercel)
├── render.yaml            # Render Blueprint
├── vercel.json            # Vercel static + /api rewrite config
└── docs/                  # Architecture, API setup, release notes, media
```

```powershell
npm start        # Start server on PORT (default 3000)
npm run check    # Syntax-check all server and client JS files
npm test         # Run unit, NLP, commerce, storage, and API tests
npm run test:e2e # Run Playwright browser E2E tests (requires Chromium)
```

---

## Documentation & MVP Scope

- [docs/AGENTIC_ARCHITECTURE.md](docs/AGENTIC_ARCHITECTURE.md) — Supervisor routing and tool boundaries
- [docs/API_SETUP.md](docs/API_SETUP.md) — Provider setup for Gnani, Gemini, and OpenRouter
- [docs/RELEASE-v1.md](docs/RELEASE-v1.md) — Release v1.0.0 notes
- [MARKETVOICE.md](MARKETVOICE.md) — Master implementation specification

**MVP Limitations:** Single-merchant SQLite storage (`data/marketvoice.sqlite`), manual UPI payment confirmation, and local JWT login without self-serve registration or password recovery. Do not use this demo build for real financial accounting.
