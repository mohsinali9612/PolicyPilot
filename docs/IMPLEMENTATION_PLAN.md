# PolicyPilot — Locked Implementation Plan

**Execution owner:** Claude Code (with the user reviewing milestones)  
**Approach:** Vertical slices, tests alongside features, real provider integration, no speculative schemas.

## Milestone 0 — Repository and API/MCP reconnaissance

1. Read `CLAUDE.md`, `AGENTS.md`, and every document in `docs/` including screen specifications.
2. Inspect the repository before changing files. Preserve existing work and report conflicts.
3. Fetch current `https://pricemend.com/openapi.json`; compare with `API_RECONNAISSANCE_2026-12-26.md`.
4. Inspect current API docs and terms. Run a small controlled set of public example-store calls where possible.
5. Inspect live MCP tools and input schemas via `tools/list`; identify safe read-only tools.
6. Save sanitized JSON fixtures and update `API_INTEGRATION.md` / `MCP_INTEGRATION.md` with verified facts.
7. Report any endpoint unavailable without a key, quota limitation, schema uncertainty or product requirement unsupported by provider data.

**Gate:** No guessed provider response fields or MCP input schemas may enter implementation. The UI shell and design tokens may be scaffolded while recon is documented, but live API feature mapping waits for this gate.

## Milestone 1 — Project foundation and design system

- Scaffold frontend and backend with pinned compatible dependencies.
- Establish local run commands, lint/typecheck/test commands, environment settings and `.env.example`.
- Implement locked typography, colors, spacing, surfaces, buttons, fields, header, footer, navigation, responsive foundation and accessible primitives.
- Implement routing and placeholder page shells using exact locked screen routes.
- Ensure secrets are backend-only.

## Milestone 2 — Backend integration foundation

- Implement FastAPI settings, health route, CORS, request correlation IDs and safe error responses.
- Implement async `httpx` provider client and normalized adapter.
- Build tested typed mappers for retailer search/detail, eligibility and price-check.
- Implement PolicyPilot-owned API endpoints.
- Add sanitized fixture tests and error mapping.

## Milestone 3 — Core consumer discovery

- Overview screen.
- Retailer Explorer.
- Retailer Details & Policy Evidence.
- Integrate real search/detail API; handle partial/unknown/no source data honestly.

## Milestone 4 — Return eligibility journey

- Eligibility wizard.
- Normalized assessment service and result states.
- Eligibility Results page.
- Tests for every semantic outcome and API error.

## Milestone 5 — Price-adjustment journey

- Price Adjustment wizard using the actual `POST /v1/price-check` contract and/or `GET /v1/price-adjustment` policy lookup as appropriate.
- Result page with explicit mappings for provider verdict values.
- Avoid assuming that policy lookup equals a purchase-specific assessment.
- Tests for every provider verdict, unknown and error.

## Milestone 6 — Activity, transparency and MCP

- Browser-local activity metadata with approved 30-day retention and clear-all.
- About & Data Sources with truthful provider/data/independence disclosures.
- MCP backend client, live discovery, allow-list and schema-driven Developer Lab.
- Exclude mutating/PII/bulk/unrelated tools.

## Milestone 7 — Integration, polish and verification

- Complete cross-screen navigation and preserved retailer context.
- Responsive design and accessibility pass.
- Run all unit/integration/E2E/build/lint checks.
- Verify no secrets or raw provider data are committed or exposed.
- Confirm terms/cache behavior.

## Milestone 8 — Demo packaging and handoff

- Write README with prerequisites, exact setup commands, environment config, run/test/build instructions, troubleshooting, known limitations and screenshots only if actually captured.
- Deploy only after approval and confirm provider key configured securely.
- Provide live demo URL only after deployment is completed and tested; do not invent a URL.
- Prepare a short reviewer walkthrough and email submission copy only when requested.

## Operating rules

- Work in small, reviewable milestones and keep the project runnable.
- Tests are written alongside each feature.
- Do not add a database, auth, receipt scan or claim submission to V1.
- Do not perform destructive repo cleanup or large unrelated refactors.
- Ask before deploying, buying services, creating accounts, changing provider plans, sending emails, or taking irreversible/externally visible actions.
- After each milestone report: files changed, behavior implemented, tests actually run/results, decisions made, open blockers and next milestone.
