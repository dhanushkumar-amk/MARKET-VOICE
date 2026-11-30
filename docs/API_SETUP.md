# MarketVoice provider setup

This guide covers the local prototype's real provider flow. The repository uses Gemini for schema-constrained agent routing and translation, Gnani for server-side STT/TTS, and SQLite for persistence. Provider keys are never sent to the browser.

## 1. Create the local environment file

From the project directory:

```powershell
Copy-Item .env.example .env
notepad .env
```

The server loads `.env` on startup. The file is already ignored by Git. Never place real secrets in `.env.example`, frontend JavaScript, screenshots, commits, or chat messages.

After editing `.env`, restart `npm start`, open **Settings**, and check **Integration readiness**. “Key detected” only confirms that the required environment variables exist.

## 2. Local JWT login

The current build uses one local merchant account and signs an eight-hour JWT on successful login. Set your own values in `.env`:

```dotenv
AUTH_EMAIL=you@example.com
AUTH_PASSWORD=choose-a-strong-password
JWT_SECRET=replace-with-at-least-32-random-characters
JWT_EXPIRES_SECONDS=28800
```

Generate a strong JWT secret in PowerShell:

```powershell
[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

Restart the server after changing these values. The browser keeps the JWT in session storage, so closing the tab clears it. All business API routes require the token. For production, add password hashing, rate limiting, secure account recovery, revocation, tenant scoping, and HTTPS; or replace this local flow with a managed identity provider.

## 3. SQLite prototype database

SQLite requires no external account or API key. On first authenticated use, the server creates:

```text
data/marketvoice.sqlite
```

You can choose another location in `.env`:

```dotenv
SQLITE_PATH=./data/marketvoice.sqlite
```

Inventory, orders, customer credit, settings, the active cart, discounts, and negotiation history are stored by merchant ID. The database and its WAL files are ignored by Git. To back up the prototype, stop the server and copy the `.sqlite` file. Do not edit or copy it while writes are active.

## 4. Gnani Speech

1. Create or sign in to an account at [Gnani's API platform](https://app.gnani.ai/).
2. Generate an API key and place it in `GNANI_API_KEY`.
3. Keep the official base and endpoint values from `.env.example` unless Gnani gives your account different endpoints.

```dotenv
GNANI_API_KEY=your_key_here
GNANI_API_BASE=https://api.vachana.ai
GNANI_STT_URL=https://api.vachana.ai/stt/v3
GNANI_TTS_URL=https://api.vachana.ai/api/v1/tts/inference
```

The server sends bounded WAV clips to the official REST STT endpoint with `X-API-Key-ID`, `model=prisma-v3.0`, `format=transcribe`, and the selected language hint. The UI never calls Gnani directly. The server sends translated text to Gnani TTS with a language-specific voice and returns WAV audio to the browser.

The Counter supports these language options: Tamil, Hindi, English, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati and Punjabi. STT language hints and TTS voices are configured from the official Gnani catalog. Test the exact languages and account quotas before production use. Follow the [Gnani quick start](https://docs.gnani.ai/api/introduction/quick-start), [STT reference](https://docs.gnani.ai/api/STT/speech-to-text), [TTS reference](https://docs.gnani.ai/api/TTS/tts-inference), and [voice catalog](https://docs.gnani.ai/api/TTS/available-voices).

## 5. Gemini

1. Open [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Store it as `GEMINI_API_KEY`.
3. Choose a model actually enabled for your account and set `GEMINI_MODEL` accordingly.

```dotenv
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=your_enabled_model
```

Use the current [Gemini API getting-started guide](https://ai.google.dev/gemini-api/docs/get-started). The implemented supervisor requests schema-constrained output, validates intents, product IDs, quantities, methods, and numeric bounds, and sends only a public catalogue projection. Provider failure automatically uses the deterministic multilingual parser. Money, stock, permissions, and approvals remain deterministic server code—not LLM decisions.

## 6. Neon PostgreSQL (future production option)

1. Create a project at [Neon](https://console.neon.tech/).
2. Select **Connect** and copy the pooled connection string into `DATABASE_URL`.
3. Disable pooling in the same dialog and copy the direct connection string into `MIGRATION_DATABASE_URL` for Alembic migrations.

```dotenv
DATABASE_URL=postgresql://role:password@host-pooler.region.aws.neon.tech/database?sslmode=require&channel_binding=require
MIGRATION_DATABASE_URL=postgresql://role:password@host.region.aws.neon.tech/database?sslmode=require&channel_binding=require
```

Use the values Neon generates rather than typing a URL manually. See Neon's [connection guide](https://neon.com/docs/connect/connect-from-any-app). The production migration still requires the FastAPI/SQLAlchemy/Alembic implementation described in `MARKETVOICE.md`; the present Node demo does not write to Neon.

## 7. Verification sequence

Run these checks after each integration is implemented:

```powershell
npm run check
npm test
npm start
```

Then verify:

1. Settings reports the expected keys as detected without displaying their values.
2. Gnani transcribes recorded Tamil, Hindi, and English test clips and TTS playback stops recording to avoid feedback.
3. Gemini returns only schema-valid intents; malformed or malicious output cannot call arbitrary tools.
4. JWT login rejects missing, malformed, expired, and incorrectly signed tokens.
5. Production authentication and persistence keep every business tenant-scoped.
6. Neon checkout remains atomic under duplicate and concurrent requests.
7. No secret appears in browser source, API responses, logs, receipts, or repository history.

## Current implementation status

| Area | Status |
| --- | --- |
| Commerce calculations, margin floor, inventory checks | Implemented and tested locally |
| Typed multilingual catalogue parsing | Implemented and tested locally |
| Browser recording + Gnani STT/TTS | Implemented with server-side adapters |
| Gemini supervisor and specialist routing | Implemented with structured output and deterministic fallback |
| Local JWT authentication | Implemented and tested |
| SQLite prototype persistence | Implemented and tested locally |
| Neon persistence and migrations | Deferred production option |
| Real payment verification | Not implemented; UPI is manually confirmed |
