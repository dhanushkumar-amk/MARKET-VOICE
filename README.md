# MarketVoice AI

MarketVoice is a **multilingual voice bridge for Indian kirana counters**. A customer and merchant can speak different Indian languages; MarketVoice transcribes both turns with Gnani, translates for the other person, understands confirmed product requests, and prepares a safe physical-store bill. The merchant retains final approval before a request changes the bill.

Gemini supervises the conversation and routes sales, negotiation, inventory, translation, and checkout work. Agents can interpret a request, but deterministic server tools remain authoritative for product matching, prices, margin floors, inventory, idempotency, and approval. Every run is auditable in SQLite while the internal trace stays out of the merchant's way.

## Run locally

Requirements: Node.js 22 or newer for built-in SQLite. The server and browser UI use no npm package dependencies.

```powershell
npm test
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The counter accepts recorded speech, typed requests, or products added directly from the catalog.

Sign in with the default local account:

```text
Email: merchant@marketvoice.local
Password: marketvoice-demo
```

Change these credentials and `JWT_SECRET` in `.env` before sharing or deploying the app.

1. Choose the merchant language and customer language independently.
2. Use the customer demo phrase `मुझे दो किलो पोन्नी चावल चाहिए`.
3. Review the detected `2 kg Ponni Rice` item. Tamil translation is available when Gemini is configured.
4. Click **Confirm & add**; items never enter the bill before this confirmation.
5. Try `ஒரு லிட்டர் தேங்காய் எண்ணெய்` to verify the exact Coconut Oil match.
6. Try an offer such as `Can you give Ponni Rice for 45 rupees?` to test the margin policy.
7. Complete the physical sale with Cash, UPI request, or Credit sale.
8. Open Inventory and Orders to verify the stock movement and receipt. Use Credit book to manage accounts and record repayments.

### Install as an app or run with Docker

MarketVoice is an installable PWA. In Chrome or Edge, use the browser's install control (or the **Install app** button when it appears) to add the Counter to a phone/tablet home screen. The app shell can load offline. Sign-in, sales, inventory, and provider calls require a server connection.

For the hackathon container submission:

```powershell
Copy-Item .env.example .env
# Add GNANI_API_KEY and GEMINI_API_KEY to .env
docker compose up --build
```

Then open `http://localhost:3000`. SQLite persists in the `marketvoice-data` Docker volume.

The microphone records a bounded WAV clip in the browser and sends it to the server. The server calls Gnani STT and returns the transcript; Gnani TTS speaks the translated response. The typed command field remains available for noisy counters or provider outages.

## What is real in this MVP

- Server-side parsing, exact multilingual product matching, price-floor evaluation, stock checks, discount-floor validation, idempotent checkout, and UPI URI generation
- Signed JWT merchant login with protected API routes and session restoration
- Agent supervisor with specialist commerce and translation agents plus auditable SQLite run history
- Gemini structured intent routing with deterministic fallback when the provider is unavailable
- SQLite persistence for inventory, draft cart, orders, settings, credit accounts, and negotiation outcomes
- Explicit payment states; a UPI request is never presented as verified payment
- Gnani STT/TTS adapters, Gemini translation, and automated unit/API tests with provider calls mocked in the suite

## Demo limitations

This is a clean local vertical slice, not the production architecture described in `MARKETVOICE.md`. Merchant data is stored in `data/marketvoice.sqlite` and scoped to the authenticated JWT subject. Local JWT login is implemented, but account registration, password recovery, password hashing, revocation, and true multi-user tenant administration are not. UPI confirmation is manual. Do not use this build for real financial records.

Neon remains a future production persistence option, and a managed identity provider can replace local JWT login later. Gnani's current REST contracts are implemented for bounded STT/TTS clips; test the exact languages and account quotas before production use.

## Commands

```powershell
npm start   # serve the application on PORT (default 3000)
npm test    # run commerce, NLP, and HTTP tests
npm run check # check JavaScript syntax
```

The browser UI lives in `public/`, server modules in `lib/`, and automated tests in `tests/`. The browser assets are served directly.

Environment variables are documented in `.env.example`.

For provider accounts, secure environment setup, official documentation links, and the remaining activation work, see [docs/API_SETUP.md](docs/API_SETUP.md).
