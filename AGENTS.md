# Repository Agent Instructions

## Project identity

PolicyPilot is an independent demonstration application built to show consumer-facing use of Pricemend's retailer-policy REST API and a separate developer-facing MCP workbench.

## Sources of truth

1. User-approved locked decisions in `docs/DECISIONS.md`.
2. Product behavior and boundaries in `docs/PRODUCT_SPEC.md`.
3. UX requirements in `docs/UX_DESIGN_SYSTEM.md` and `docs/screens/`.
4. Live current Pricemend documentation/OpenAPI and actual inspected responses for provider contracts.
5. `docs/API_INTEGRATION.md` and `docs/MCP_INTEGRATION.md` as project integration summaries, updated whenever live contracts change.

If sources conflict, do not silently choose. Preserve the user-locked product intent, inspect live provider truth, update documentation and clearly report the conflict.

## Repository safety

- Do not overwrite or delete files without inspection.
- Do not commit secrets, `.env`, raw sensitive provider payloads or user PII.
- Do not use mock data in production or label mock output as live.
- Keep fixtures sanitized and clearly marked.
- Avoid unrelated dependencies and abstractions.

## Code expectations

- Python: formatting/linting/type checking, Pydantic validation, async provider access and tests.
- TypeScript: strict mode, typed API layer, accessible components and feature-oriented structure.
- Use the project's documented commands; update README when commands change.
- All user-visible error states must be understandable and must not leak internal details.

## Review expectations

Before declaring a feature done, compare it with the matching screen specification and acceptance criteria. State what has been tested and what remains unverified.
