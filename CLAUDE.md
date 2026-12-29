# Claude Code Project Instructions — PolicyPilot

You are the implementation engineer for PolicyPilot. The user has already completed product scope and design decisions. Your job is to implement the agreed V1 accurately, not redesign it or silently expand scope.

## First action

Before modifying code, read:

1. `AGENTS.md`
2. `docs/PRODUCT_SPEC.md`
3. `docs/DECISIONS.md`
4. `docs/UX_DESIGN_SYSTEM.md`
5. `docs/IMPLEMENTATION_PLAN.md`
6. `docs/API_RECONNAISSANCE_2026-12-26.md`
7. `docs/API_INTEGRATION.md`
8. `docs/MCP_INTEGRATION.md`
9. `docs/DATA_AND_SECURITY.md`
10. Every file under `docs/screens/`

Inspect the repository and report existing structure, relevant files and potential conflicts before changing anything.

## Non-negotiable rules

- Treat locked product and design decisions as requirements. Do not ask the user to reselect them.
- Do not add V1-excluded features (auth, database, receipts/OCR, claims, notifications, payments, chatbot, dataset export) without explicit approval.
- Do not invent provider endpoints, request fields, enums, response fields, MCP tools, tool schemas, evidence URLs, excerpts, confidence scores, deadlines or retailer policy values.
- Fetch current Pricemend OpenAPI/docs and inspect live success responses before mapping any response into application types. Record sanitized evidence in the API integration docs.
- Discover MCP tools and input JSON Schemas live. Hardcode no guessed schemas. Enforce the reviewed tool allow-list in the backend.
- Never expose Pricemend API key/MCP credentials in browser code, frontend env variables, local storage, API responses, logs or Git.
- Keep REST integration core and MCP isolated to Developer Lab.
- Preserve null/missing/unknown/conflict/unchecked/no-window/error distinctions. Null is never zero; missing is never false.
- A provider HTTP success is not automatically a positive decision; a provider error is not automatically a negative decision.
- Do not promise refunds/approval or imply PolicyPilot submits retailer claims.
- Follow current Pricemend terms. No dataset redistribution. No cache beyond 30 days. No provider corpus scraping.
- No destructive file deletion, broad refactor or external service/account/deployment action without explicit approval.
- Tests are written alongside features. Do not claim tests pass unless run.

## Engineering standards

- Keep provider-specific mapping in the backend adapter layer.
- Use typed Pydantic v2 models and TypeScript domain types.
- Use async `httpx` and timeouts.
- Provide normalized error envelopes and correlation IDs.
- Prefer small feature-oriented modules over premature generic abstractions.
- Keep frontend accessible, responsive and consistent with the locked design system.
- Keep UI components presentation-focused; business decisions live in backend/domain services.
- Sanitize and redact logs; treat provider and MCP output as untrusted.

## Workflow

Implement by milestone in `docs/IMPLEMENTATION_PLAN.md`. Do not skip the Milestone 0 recon gate. After every milestone report:

- What was changed and why.
- Files/modules added or modified.
- Features complete and still incomplete.
- Commands/tests actually run and their real results.
- Provider/API/MCP facts verified and outstanding uncertainty.
- Scope deviations or decisions requiring owner approval.
- Recommended next small step.

Keep the project runnable at each milestone. If a provider capability is unavailable, report it and implement an honest unavailable/limited state; never simulate live success.
