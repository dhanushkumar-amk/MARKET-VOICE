# MarketVoice agentic architecture

## Product focus

MarketVoice is an agentic voice-commerce copilot for small Indian merchants. A merchant or customer speaks naturally; MarketVoice converts that turn into a bounded commerce action without giving an LLM control over money, stock, or payment.

The core promise is: **one spoken request reaches the right specialist, deterministic business rules keep it safe, and the merchant approves sensitive actions.**

## Agent team

| Agent | Responsibility | Allowed outcome |
| --- | --- | --- |
| Supervisor | Understand and route each request | Select one specialist and produce a structured intent |
| Sales | Product matching and cart requests | Add, remove, or clear proposed cart lines |
| Negotiation | Offers and discount requests | Send exact values to the margin-policy tool |
| Inventory | Stock questions | Read current SQLite-backed stock |
| Credit | Khata summaries | Read aggregate outstanding credit |
| Checkout | Cash or UPI handoff | Prepare checkout and request merchant confirmation |

## Execution boundary

Gemini receives the request plus a public catalogue projection containing product IDs, names, aliases, units, prices, and stock. Cost and margin data are not sent to the model. Gemini returns schema-constrained JSON; the server validates product IDs, quantities, intent, payment method, and numeric bounds.

The following remain deterministic server operations:

- Gross-margin floors and counter-offers
- Stock validation and deduction
- Discount validation
- Checkout idempotency
- UPI request construction
- SQLite persistence
- Merchant approval requirements

If Gemini times out, rejects the request, or returns unusable data, the supervisor falls back to the local multilingual parser. The returned response identifies whether the source was `gemini`, `deterministic`, or `deterministic-fallback`.

## Runtime flow

```text
Voice or typed request
        │
        ▼
Supervisor agent ── Gemini structured routing / deterministic fallback
        │
        ▼
Specialist agent ── Sales / Negotiation / Inventory / Credit / Checkout
        │
        ▼
Deterministic tool ── validates policy, stock, money, and approval
        │
        ▼
Merchant UI + SQLite audit trace
```

## API

`POST /api/agent/run` accepts a message, public catalogue, cart context, speaker mode, and aggregate credit context. It returns the selected agent, structured intent, deterministic reply, approval requirement, provider source, model, latency, and execution trace.

`GET /api/agent/runs?limit=20` returns the authenticated merchant's recent audit history. Both routes require the local JWT.
