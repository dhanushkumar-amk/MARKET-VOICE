# MarketVoice AI

MarketVoice is an **agentic voice-commerce copilot for Indian kirana merchants**. Its main job is to turn natural Tamil, Hindi, or English counter conversations into safe commerce actions: build the cart, protect margins, answer stock questions, summarize customer credit, and prepare checkout while the merchant retains final approval.

The supervisor uses Gemini structured reasoning when configured and routes work to Sales, Negotiation, Inventory, Credit, or Checkout agents. Those agents can interpret a request, but deterministic server tools remain authoritative for prices, margin floors, inventory, idempotency, and approval. Every run and trace is stored in SQLite.

## Run locally

Requirements: Node.js 22 or newer (the prototype uses Node's built-in SQLite module).

```powershell
npm test
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000), then choose **Voice sale**. A useful demo sequence is:

Sign in with the default local account:

```text
Email: merchant@marketvoice.local
Password: marketvoice-demo
```

Change these credentials and `JWT_SECRET` in `.env` before sharing or deploying the app.

1. Enter `2 kg Ponni Rice and 1 litre oil` in **Type instead**, or use a quick chip.
2. Enter `Customer says rice for 45` to test the margin policy.
3. Choose the safe counter-offer.
4. Select Cash or UPI, review the cart, and use **Confirm sale**.
5. Open Inventory and Orders to verify the stock movement and receipt.

Browser speech recognition depends on browser support and permission. The typed command field always remains available.

## What is real in this MVP

- Server-side parsing, price-floor evaluation, stock checks, discount-floor validation, idempotent checkout, and UPI URI generation
- Signed JWT merchant login with protected API routes and session restoration
- Agent supervisor with five specialist commerce agents and auditable SQLite run history
- Gemini structured intent routing with deterministic fallback when the provider is unavailable
- SQLite persistence for inventory, draft cart, orders, settings, credit accounts, and negotiation outcomes
- Explicit payment states; a UPI request is never presented as verified payment
- Automated unit and API tests with no external credentials required

## Demo limitations

This is a clean local vertical slice, not the production architecture described in `MARKETVOICE.md`. Merchant data is stored in `data/marketvoice.sqlite` and scoped to the authenticated JWT subject. Local JWT login is implemented, but account registration, password recovery, password hashing, revocation, and true multi-user tenant administration are not. Browser speech APIs still power the UI even though the configured Gnani credentials have been verified separately. UPI confirmation is manual. Do not use this build for real financial records.

Gnani, Neon, and Gemini require verified provider contracts and credentials before production integration. Their endpoint shapes have intentionally not been invented here. A managed identity provider can replace the local JWT login later if needed.

## Commands

```powershell
npm start   # serve the application on PORT (default 3000)
npm test    # run commerce, NLP, and HTTP tests
```

Environment variables are documented in `.env.example`.

For provider accounts, secure environment setup, official documentation links, and the remaining activation work, see [docs/API_SETUP.md](docs/API_SETUP.md).
