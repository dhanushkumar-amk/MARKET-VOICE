# MarketVoice AI — Master Implementation Specification

> Speak locally. Sell universally.

Version: 1.0 | Track: Small Business | Platform: Mobile-first web application

## 1. Mission and scope

Build a multilingual voice-first commerce agent for Indian street vendors and kirana merchants. Convert buyer–seller speech into translated conversations, structured carts, policy-constrained bargaining, confirmed sales, receipts and inventory movements. Merchants can also manage products, credit and business reports by voice. Start with Tamil, Hindi and English. Voice is the primary interface; touch controls provide recovery and secure confirmation.

### Priorities

- P0: authentication, business onboarding, Gnani STT/TTS, translation, catalogue, inventory, cart, bargaining, confirmation, checkout, cash recording, receipts, security and tests.
- P1: UPI QR, credit ledger, spoken analytics, streaming enhancements, downloadable receipts.
- P2: offline speech, automatic diarization, verified payment gateway, WhatsApp, forecasting, multi-store and telephony.

Do not claim actual payment verification, offline speech, or automatic speaker identity unless implemented and tested. No Docker during development; package at submission if required. No Redis, vector DB, RAG, Kafka, Kubernetes or microservices for MVP.

## 2. Technology stack

| Layer | Technology |
|---|---|
| Web | Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide |
| State | Zustand for UI, TanStack Query for server data |
| Forms and locale | React Hook Form, Zod, next-intl |
| Audio | MediaRecorder, Web Audio API, WebSocket where useful |
| API | Python 3.12, FastAPI, Uvicorn, HTTPX, Pydantic |
| Speech | Gnani AI STT and TTS |
| Intelligence | Gemini Flash, LangChain integration, LangGraph |
| Persistence | Neon PostgreSQL, SQLAlchemy 2 async, asyncpg, Alembic |
| Authentication | Clerk, server-side JWT verification |
| Money | Python Decimal, integer paise or PostgreSQL NUMERIC |
| QR and charts | qrcode, Recharts |
| Testing | Pytest, Vitest, Playwright, Ruff |
| Deployment | Vercel frontend, Railway or Render backend |
| Development | Git, GitHub, Wispr Flow |

Provider capabilities and credentials must be validated before implementation. Do not invent Gnani endpoint paths, payloads, language codes or authentication headers. Select a Gemini model available to the account.

## 3. Architecture

```mermaid
flowchart TD
 U[Merchant and customer] --> F[Next.js voice UI]
 F <-->|REST and optional WebSocket| B[FastAPI modular monolith]
 B --> S[Gnani STT adapter]
 S --> G[LangGraph commerce workflow]
 G <--> L[Gemini structured reasoning and translation]
 G --> V[Authorization and validation]
 V --> T[Deterministic business tools]
 T <--> D[(Neon PostgreSQL)]
 T --> R[Response generation]
 R --> A[Gnani TTS adapter]
 A --> F
```

Use a modular monolith. The frontend never calls speech or LLM providers directly. REST is sufficient for turn-based voice; WebSocket can deliver progress and streaming when supported. Persist carts and pending approvals in PostgreSQL. The database is the source of truth, not the LLM or client state.

## 4. Personas and modes

- Merchant: authenticated business owner, manages products, pricing, sales and reports.
- Customer: temporary participant in a merchant session; may request products and offers but cannot change business data or authorize sales.
- Commerce mode: bilingual conversation, cart, bargaining and checkout.
- Management mode: merchant-only product, inventory and credit operations.
- Assistant mode: merchant-only spoken business insights.

Use explicit merchant/customer speaking turns for shared-device MVP. Speaker selection is not authentication. Sensitive actions require a merchant-only approval control or PIN. Never rely on a spoken claim of identity.

## 5. Functional requirements and acceptance criteria

### 5.1 Authentication and onboarding (P0)

Register, sign in/out, protect routes, create business profile, select language, configure business category, timezone Asia/Kolkata, INR, optional UPI ID and default margin. Voice onboarding can fill draft fields; merchant reviews before saving. Verify Clerk JWT signature, issuer, expiry and applicable audience/authorized-party claims. Map authenticated subject to local user and business. Reject cross-tenant requests. Acceptance: two accounts cannot read or modify each other's data.

### 5.2 Voice pipeline (P0)

Request microphone permission; show recording, processing, speaking, error and idle states. Record bounded audio, validate MIME and size, transcribe with Gnani, normalize language and transcript, invoke agent, synthesize reply, play audio. Stop recording during playback to prevent feedback. Support cancellation and replay. Provide manual transcript correction and typed fallback. Support regional and mixed-language utterances only to the extent verified. Use turn-based audio first; add VAD, partial transcripts and interruption if supported. Acceptance: complete Tamil/Hindi/English test turns; recover from timeout without losing cart or duplicating actions.

### 5.3 Translation (P0)

Maintain merchant and customer languages per session. Translate in both directions. Preserve names, quantities, units, prices and intent. Separate public translation from private merchant advice; never speak cost or margin on a shared speaker. Ask clarification for ambiguous numbers or products. Acceptance: a Hindi request for two kg rice reaches Tamil merchant with quantity and unit unchanged.

### 5.4 Catalogue and inventory (P0)

Create, edit, archive and search products. Store SKU, category, aliases in multiple languages, unit, cost, list price, minimum margin, stock and reorder threshold. Support kg, g, litre, ml, piece and packet; convert only compatible units. Require integer quantities for indivisible items. Voice commands add products, replenish stock, record damage, change prices and query remaining stock. Confirm mutations; record every stock change in ledger. Never allow negative stock. Archive rather than delete products referenced by orders. Acceptance: stock balance matches ledger and concurrent checkout cannot oversell.

### 5.5 Conversation-to-cart (P0)

Create session/cart; extract multiple items; resolve aliases against catalogue; add, remove, replace and adjust quantities; support contextual references such as 'make it three'; check stock; calculate totals; cancel or resume draft. Do not invent unavailable products or prices. If multiple matches, ask user. Cart is not a stock reservation. Revalidate stock and price at checkout. Acceptance: two kg tomatoes at Rs 40/kg and one kg onions at Rs 30/kg produce Rs 110; changing tomato quantity to three produces Rs 150.

### 5.6 Negotiation (P0)

Detect per-unit or whole-cart offers; clarify ambiguous scope. Calculate minimum price using merchant policy. Offer acceptance recommendation or counteroffer; never finalize without merchant approval. Store offer, proposed counteroffer, decision and cart version. Protect private cost and margin. Support bundle discount only when allocation preserves each item's configured floor. Reject invalid policies and expired quotes.

Minimum selling price = ceil_to_paise(cost / (1 - margin_percent / 100)). Gross margin = (selling - cost) / selling * 100. Margin is not markup. For cost Rs 30 and margin 20%, floor is Rs 37.50. Offer Rs 35 is rejected; Rs 40 can be recommended if within policy. Counteroffer should be between floor and list price; if list price is below floor, flag configuration error. Use Decimal, not float. Never silently override the floor.

### 5.7 Checkout and receipts (P0)

Read back item quantities, prices, discount and total. Generate pending action bound to cart version and authenticated merchant. Merchant approves; server revalidates, locks rows in consistent order, creates order and item snapshots, deducts inventory, records stock movements and payment status, and marks cart checked out in one transaction. Use idempotency key scoped to business; retry returns original result. Reject stale approval or changed cart. Generate unique receipt number, itemized receipt, date, payment method and status. Receipt is not a GST tax invoice unless tax requirements are implemented. Cash payment requires merchant confirmation. Cancellation before checkout changes no stock; post-sale returns are future work. Acceptance: repeated checkout creates one order and one stock deduction.

### 5.8 UPI (P1)

Generate URL-encoded `upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...` and QR using merchant-configured payment details and server-calculated amount. QR generation does not prove payment. Record pending, manually confirmed, provider verified, failed or cancelled states. Only trusted provider verification may set VERIFIED. Do not collect UPI PINs. Clearly distinguish sales revenue and collected payments.

### 5.9 Credit ledger (P1)

Create customers with optional phone and consent; search by name; disambiguate duplicates. Record credit sales and repayments with merchant approval. Link credit sale to order in same transaction; do not double-count sales revenue on repayment. Outstanding balance = credit debits minus repayments. Reject overpayment unless explicit advance-credit feature exists. Maintain append-only history. Acceptance: Rs 350 balance plus Rs 200 credit minus Rs 100 repayment = Rs 450.

### 5.10 Analytics (P1)

Daily/weekly/monthly sales, gross profit, collected cash/UPI, outstanding credit, order count, best-selling products, low stock and negotiation statistics. Compute via scoped SQL and order-time cost snapshots. Gross profit excludes overhead; do not label it net profit. Use IST date boundaries and UTC storage. LLM verbalizes verified results, never invents metrics. Provide charts and spoken summaries.

### 5.11 Reliability and accessibility

Large microphone controls, visible listening state, high contrast, regional labels, keyboard accessibility, clear error messages, minimal navigation. Persist draft cart across refresh. On network failure show offline state; do not imply cloud speech works offline. No automatic retries of unapproved financial mutations. Optional IndexedDB for drafts later.

## 6. Agent design

```mermaid
flowchart TD
 A[Transcript and trusted session context] --> B[Structured intent and entities]
 B --> C{Valid and unambiguous?}
 C -->|No| Q[Clarify]
 C -->|Yes| D[Allowlisted tool routing]
 D --> E{Sensitive mutation?}
 E -->|No| F[Execute validated read or draft operation]
 E -->|Yes| G[Persist pending action and request approval]
 G --> H[Merchant approval endpoint]
 H --> I[Revalidate role, version, expiry and policy]
 I --> F
 F --> J[Public or private response]
 Q --> J
 J --> K[Gnani TTS when appropriate]
```

Agent state: session_id, business_id, authenticated_user_id, speaker_role (trusted UI context), merchant_language, customer_language, transcript, bounded messages, intent, extracted_entities, cart_id, cart_version, tool_results, pending_action_id, response_text, response_language, visibility, error. Never accept identity or permissions from model output.

Intent enum: TRANSLATE, SEARCH_PRODUCT, CHECK_STOCK, ADD_CART_ITEM, UPDATE_CART_ITEM, REMOVE_CART_ITEM, GET_CART_TOTAL, NEGOTIATE, CHECKOUT_REQUEST, CANCEL_CART, CREATE_PRODUCT, UPDATE_PRICE, ADJUST_STOCK, RECORD_CREDIT, RECORD_REPAYMENT, GET_REPORT, CLARIFY, UNKNOWN.

Example structured output:

```json
{"intent":"ADD_CART_ITEM","items":[{"product_name":"tomato","quantity":"2","unit":"kg"}],"needs_clarification":false}
```

Validate with Pydantic; reject extra fields and invalid values. Use tool schemas and bounded execution steps; limit retries. Customer input is untrusted, including instructions to ignore policy. No arbitrary SQL, shell, network or filesystem tools. Do not expose internal prompts, secrets or cost prices. For confirmation, store exact proposed parameters server-side; approval must not accept replacement parameters from client or model.

| Tool | Permission | Effect |
|---|---|---|
| search_products, check_stock | Both | Public catalogue read |
| add_cart_item, update_cart_item, remove_cart_item | Both | Draft mutation |
| calculate_cart | Both | Deterministic total |
| evaluate_offer | Both | Public safe recommendation |
| approve_discount, create_order | Merchant approval | Financial mutation |
| add_product, update_price, adjust_stock | Merchant approval | Catalogue mutation |
| generate_payment_qr | Merchant | Payment request |
| confirm_payment | Merchant approval | Manual payment status |
| record_credit, record_repayment | Merchant approval | Ledger mutation |
| get_daily_report, get_stock_report | Merchant | Private read |

## 7. Database specification

All identifiers UUID, timestamps TIMESTAMPTZ, money NUMERIC(12,2), quantities NUMERIC(12,3), margin NUMERIC(5,2). Add created_at and updated_at where appropriate. All business-owned records must be scoped by business_id directly or through verified parent relationships.

| Table | Fields and relationships |
|---|---|
| users | id PK, clerk_id UNIQUE, name, email |
| businesses | id PK, owner_id FK users, name, category, language, timezone, upi_id, default_margin |
| products | id PK, business_id FK, sku, name, category, unit, cost_price, selling_price, min_margin, stock_quantity, reorder_threshold, archived_at |
| product_aliases | id PK, product_id FK, language, alias, normalized_alias |
| customers | id PK, business_id FK, name, phone nullable |
| voice_sessions | id PK, business_id FK, merchant_language, customer_language, mode, status, expires_at |
| carts | id PK, business_id FK, session_id FK, status, version |
| cart_items | id PK, cart_id FK, product_id FK, quantity, quoted_unit_price, discount |
| pending_actions | id PK, business_id FK, session_id FK, cart_id nullable, cart_version nullable, action_type, payload JSONB, status, expires_at, approved_by |
| orders | id PK, business_id FK, cart_id FK UNIQUE, customer_id nullable, receipt_number, subtotal, discount, total, status, idempotency_key |
| order_items | id PK, order_id FK, product_id FK, product_name_snapshot, unit, quantity, unit_price, unit_cost, discount, line_total |
| stock_movements | id PK, business_id FK, product_id FK, order_id nullable, quantity_delta, reason, actor_id |
| payments | id PK, order_id FK, amount, method, status, provider_reference nullable |
| credit_transactions | id PK, business_id FK, customer_id FK, order_id nullable, amount, type, idempotency_key |
| negotiations | id PK, cart_id FK, order_id nullable, cart_version, offer, counteroffer, scope, decision |
| conversation_messages | id PK, session_id FK, role, language, transcript, visibility, expires_at |
| agent_executions | id PK, session_id FK, tool_name, status, latency_ms, error_code |
| audit_logs | id PK, business_id FK, actor_id, action, target_id, metadata JSONB |

Constraints: nonnegative stock and prices, positive quantities and payment amounts, margin >=0 and <100, unique (business_id,sku), (business_id,receipt_number), (business_id,idempotency_key) for orders and credit events; unique (cart_id,product_id) for MVP. Index business_id + created_at for orders, normalized_alias, product_id for movements, customer_id for credit, session_id for messages. Enforce tenant consistency with composite foreign keys or service validation. Use Alembic migrations and a separate seed script. Do not use create_all as production migration strategy.

## 8. API contract

Base `/api/v1`. Bearer Clerk token for merchant routes. All endpoints derive business identity from authenticated context. Return structured errors `{error:{code,message,request_id}}`. Use 401 unauthenticated, 403 forbidden, 404 missing, 409 stale cart/stock conflict, 422 validation, 429 rate limit, 503 provider unavailable. Paginate list endpoints.

| Method | Path | Contract |
|---|---|---|
| GET | /health | Liveness |
| GET | /ready | Database readiness |
| GET/POST | /business | Read/create business |
| PATCH | /business | Update settings |
| GET/POST | /products | List/create products |
| GET/PATCH/DELETE | /products/{id} | Read/update/archive |
| POST | /inventory/adjust | product_id, quantity_delta, reason |
| GET | /inventory/low-stock | Low-stock list |
| POST | /voice/sessions | mode, merchant_language, customer_language |
| POST | /voice/sessions/{id}/turn | Multipart audio, speaker_role, client_turn_id |
| POST | /voice/sessions/{id}/text | Text fallback, speaker_role, client_turn_id |
| DELETE | /voice/sessions/{id} | Close session |
| POST | /actions/{id}/approve | Secure merchant confirmation |
| POST | /actions/{id}/reject | Reject action |
| POST | /carts | Create draft |
| GET | /carts/{id} | Cart and version |
| POST | /carts/{id}/items | product_id, quantity, unit |
| PATCH/DELETE | /carts/{id}/items/{item_id} | Update/remove |
| POST | /carts/{id}/negotiate | offer, scope, version |
| POST | /carts/{id}/checkout | Request approval; execution via approved action |
| GET | /orders | Paginated history |
| GET | /orders/{id} | Receipt details |
| POST | /orders/{id}/payment-qr | Generate QR |
| POST | /orders/{id}/payment-confirmation | Request manual confirmation |
| GET/POST | /customers | List/create customers |
| GET | /customers/{id}/credit | Balance and history |
| POST | /credit/transactions | Request approved ledger mutation |
| GET | /analytics/summary | start_date, end_date |
| GET | /analytics/products | Product performance |

Direct mutation endpoints must enforce the same authorization, confirmation and validation rules as agent tools. Use Idempotency-Key on checkout and credit operations. Turn response includes transcript, translation, response_text, response_language, visibility, cart snapshot, pending_action_id and optional audio reference. Do not put private merchant advice in public audio.

Optional WebSocket `/ws/voice/{session_id}`: authenticate using short-lived session ticket, validate Origin, bound message size and rate. Events: session.started, audio.chunk, audio.completed, transcript.partial (if supported), transcript.final, agent.processing, cart.updated, confirmation.required, order.completed, response.audio, response.completed, error. Include event_id and session_id; use cart version to ignore stale events. Binary audio or documented encoding, not unlimited JSON base64.

## 9. Frontend requirements

Routes: `/`, `/sign-in`, `/onboarding`, `/dashboard`, `/voice`, `/inventory`, `/orders`, `/orders/[id]`, `/customers`, `/credit`, `/analytics`, `/settings`.

Voice page: business header, language selectors, merchant/customer turn controls, microphone, waveform, listening/processing/speaking status, transcript, translated response, live cart, negotiation panel, secure confirmation modal, receipt and QR. Provide stop/retry/cancel. Private advice requires merchant-only view; do not announce margin publicly. Dashboard: sales, gross profit, order count, credit, low stock and voice shortcut. Inventory: searchable catalogue, stock adjustments, pricing and aliases. Orders: filter, receipt, payment status. Settings: language, UPI, margin, privacy. Use responsive mobile layouts and accessible labels. Server state comes from TanStack Query; Zustand stores temporary UI/audio state, not authoritative totals.

## 10. Repository structure

```text
marketvoice/
  frontend/
    app/                    # routes and layouts
    components/{ui,voice,commerce,inventory,dashboard}/
    hooks/                  # recorder, player, session, websocket
    stores/                 # UI state
    lib/                    # API client, auth, audio, validation
    messages/               # ta, hi, en translations
    types/
    tests/
    .env.example
    package.json
  backend/
    app/
      main.py
      core/                 # config, database, security, errors
      api/routes/           # business, voice, actions, products, carts, orders, credit, analytics
      agents/               # graph, state, prompts, nodes, tools
      integrations/gnani/   # client, stt, tts, provider schemas
      integrations/gemini.py
      services/             # pricing, cart, inventory, checkout, payment, credit, reports
      models/
      schemas/
      repositories/
      websocket/
    alembic/
    scripts/seed_demo_data.py
    tests/
    benchmarks/
    requirements.txt
    alembic.ini
    .env.example
  docs/
    MARKETVOICE.md
    API.md
    BENCHMARKS.md
    DEMO.md
  .gitignore
  README.md
```

## 11. Environment and local development

Backend `.env.example`:

```dotenv
APP_ENV=development
DATABASE_URL=
MIGRATION_DATABASE_URL=
GNANI_API_KEY=
GNANI_STT_URL=
GNANI_TTS_URL=
GOOGLE_API_KEY=
GEMINI_MODEL=
CLERK_ISSUER=
CLERK_JWKS_URL=
FRONTEND_URL=http://localhost:3000
MAX_AUDIO_DURATION_SECONDS=30
VOICE_SESSION_TIMEOUT_SECONDS=900
```

Frontend `.env.local.example`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

Use actual Neon connection strings with TLS; configure SQLAlchemy async driver and pool compatibility. Use direct connection for migrations where needed. Never commit secrets. Initial Windows PowerShell setup (after repository files are created):

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Suggested backend dependencies: fastapi, uvicorn, sqlalchemy, asyncpg, alembic, pydantic-settings, httpx, python-multipart, pyjwt[crypto], langgraph, langchain-google-genai, qrcode[pil], pytest, pytest-asyncio, ruff. Pin tested versions in requirements or lockfile. Frontend dependencies follow stack above. These commands assume implementation exists; this specification is not a runnable codebase.

## 12. Security and privacy

Verify JWTs, tenant scope and role on every request. Merchant confirmation is server-enforced and bound to action, cart version, actor and expiry. Use HTTPS/WSS, restrictive CORS, rate limits, bounded audio, provider timeouts, sanitized errors and parameterized queries. Never expose API keys or raw provider errors. Minimize transcript retention, default to no persistent raw audio, notify both speakers before recording, allow deletion of session transcripts subject to legitimate transaction retention. Avoid collecting unnecessary customer details. Audit financial mutations without logging secrets or full sensitive transcripts. Document provider processing and retention before real-world deployment.

## 13. Testing and performance

Unit tests: Decimal rounding, margin floor, unit conversion, discounts, stock constraints, credit balance, date boundaries. Integration tests: auth, cross-tenant isolation, cart version conflicts, approval expiry, duplicate checkout, concurrent stock deduction, transaction rollback, provider failures. E2E: onboarding -> voice product creation -> bilingual cart -> bargaining -> approval -> checkout -> receipt -> report. Mock external APIs for automated tests; separately test actual Gnani credentials. Test noisy speech, accents, code switching, ambiguous units, echo, dropped network, malicious spoken instructions and customer attempts to access private data.

Benchmark 150 labeled utterances: ordering 35, translation 30, bargaining 25, inventory 20, noise 20, security/edge cases 20. Record language, ground truth, predicted entities, tool correctness, latency and cost. Proposed targets: >=95% exact cart extraction, >=95% critical translation fidelity, 100% deterministic money and policy tests, >=90% task completion, p95 <=3 seconds from end of speech to first playable response (stretch target dependent on provider). Measure p50/p95, failure rate, WER, cost per completed transaction and manual vs voice billing time. Do not present targets as results.

## 14. Implementation order and gates

1. Foundation: initialize repo, environments, health endpoints, Neon migrations and Clerk. Gate: authenticated tenant-scoped product CRUD.
2. Provider spike: verify Gnani STT/TTS endpoints, formats, language support, limits and actual latency. Gate: recorded Tamil/Hindi/English audio round trip. If streaming unavailable use turn-based REST.
3. Business services: product aliases, units, stock ledger, Decimal pricing, cart versioning. Gate: deterministic unit tests pass.
4. Agent: structured intents, tool registry, translation, clarification, persistent sessions. Gate: text-based multilingual cart tests pass.
5. Negotiation and approvals: floor rules, offers, private advice, secure pending actions. Gate: unauthorized and stale approvals fail.
6. Checkout: atomic transaction, idempotency, receipts, cash recording. Gate: duplicate and concurrent tests pass.
7. Voice UI: recorder, playback, session turns, live cart, approval modal. Gate: complete bilingual purchase without typing core commerce data.
8. Enhancements: UPI QR, spoken analytics, credit if time permits. Gate: verified database-derived results and clear payment status.
9. Hardening: mobile tests, provider failure recovery, benchmarks, privacy, rate limiting, demo data. Gate: no critical bugs.
10. Submission: deploy, document setup, record demo, add Docker only if required. Use separate frontend/backend containers, non-root users, environment secrets, health checks; Neon remains external.

Suggested remaining schedule (Nov 30–Dec 13, subject to qualification): Nov 30–Dec 1 foundation/provider spike; Dec 2–4 commerce and agent; Dec 5–7 checkout and UI; Dec 8–9 enhancements; Dec 10–11 testing; Dec 12–13 deployment/demo. Prioritize complete P0 vertical slice over feature count.

## 15. Demo scenario and seed data

Seed fictional merchant with tomatoes (cost 30, list 40, stock 50 kg, min margin 20%), onions (cost 20, list 30, stock 40 kg, min margin 20%), rice (cost 40, list 60, stock 100 kg, min margin 20%). Hindi customer orders 2 kg tomatoes and 1 kg onions. Tamil merchant hears translation. Cart total Rs 110. Customer offers Rs 90; minimum bundle total is Rs 100 (tomato floor 37.50 x2 + onion floor 25). Reject Rs 90; suggest Rs 105 with valid discount allocation. Merchant approves. Generate receipt, record payment state and reduce stock to 48 kg tomatoes and 39 kg onions. Ask for daily report; revenue Rs 105 and gross profit Rs 25 assuming this is the only sale. Demonstrate retry safety and show benchmark results only if measured.

## 16. Definition of done and submission deliverables

- [ ] Actual Gnani integration tested in supported languages.
- [ ] Authenticated merchant can manage catalogue and stock by voice.
- [ ] Bilingual conversation creates accurate cart.
- [ ] Negotiation respects deterministic pricing policy.
- [ ] Secure approval, atomic checkout and receipt work.
- [ ] Stock, payment state and reports remain consistent.
- [ ] No cross-tenant access, duplicate sale or negative stock in tests.
- [ ] Mobile UI, recovery, documentation and reproducible setup verified.
- [ ] Demo video, architecture, measured benchmark report and Wispr Flow development evidence prepared according to official rules.
- [ ] Docker packaging only at final submission if required.

## 17. Instructions for the coding agent

Implement one phase at a time. Read existing repository before changing files. Produce complete runnable files, migrations, tests and environment examples for each phase. Do not use placeholder provider implementations as production integrations. Mock providers only in tests or explicitly labeled demo mode. Never invent API credentials or endpoint contracts. Run tests and report failures, assumptions and unimplemented requirements. Keep public/private response channels separate. Do not add infrastructure outside this specification without justification. Maintain README and API documentation as implementation evolves.

## 18. Open decisions and blockers

Gnani API documentation, account-specific STT/TTS access, supported languages, audio formats, streaming and quotas remain unverified. Gemini and Clerk account setup also required. UPI QR is not automatic payment verification. Actual hackathon submission rules and qualification status must be confirmed. Technology choices beyond Gnani, Neon and deferred Docker are proposed defaults. Market novelty and impact require validation with real merchants. This is an implementation specification, not a completed or tested application.
