# PolicyPilot — Final Lock Summary

**Status:** Product scope, global design system and ten screen compositions locked for V1 implementation.

## What is locked

- Product scope and routes: `docs/PRODUCT_SPEC.md`.
- Global visual and interaction design: `docs/UX_DESIGN_SYSTEM.md`.
- Ten screen selections: `docs/DECISIONS.md` and `docs/screens/`.
- React + TypeScript + Vite frontend; Python + FastAPI backend.
- REST-first consumer integration; MCP isolated to Developer Lab.
- No DB/auth/receipt scan/claim filing/notifications/payments/chatbot in V1.
- Minimal browser-local activity; no raw provider data or MCP result persistence.
- Backend-only credentials; terms-compliant use of Pricemend data.

## Screen decisions

| # | Screen | Locked option |
|---|---|---|
| 01 | Overview / Home | A — Intent-led Hero |
| 02 | Retailer Explorer | A — Focused Search & Vertical Results |
| 03 | Retailer Details & Policy Evidence | B — Evidence-integrated Policy Facts |
| 04 | Eligibility Checker | A — Guided Multi-step Wizard |
| 05 | Eligibility Results | A — Clear Outcome with Supporting Evidence |
| 06 | Price Adjustment Checker | A — Guided Multi-step Wizard |
| 07 | Price Adjustment Results | A — Clear Outcome with Supporting Evidence |
| 08 | My Activity | E — Compact Activity Ledger |
| 09 | About & Data Sources | B — Data Sources Directory |
| 10 | Developer Lab / MCP Explorer | A — Split-pane MCP Workbench |

## What is not locked as a provider fact

- Full success-response JSON shapes for REST endpoints.
- Live MCP tool inventory/input schemas and runtime annotations.
- Whether a given key has access to every retailer or tool.
- Any provider values not returned for the chosen retailer/purchase.

These are not product-design gaps. They are mandatory technical reconnaissance tasks for Claude Code's first milestone.

## Start implementation

Open this folder/repository in Claude Code and use `CLAUDE_CODE_IMPLEMENTATION_PROMPT.md`. Claude must first read all instructions and perform Milestone 0 reconnaissance, then implement the agreed plan milestone by milestone.
