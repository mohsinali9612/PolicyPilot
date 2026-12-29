# PolicyPilot — Locked Product & Design Decisions

This file is the decision register. Treat these decisions as locked unless the user explicitly reopens them.

## Global design decisions

1. Brand identity: Warm Contemporary Finance.
2. Typography: Expressive Contemporary — Bricolage Grotesque, DM Sans, IBM Plex Mono.
3. Color: Mineral Sage.
4. Layout: Spacious Consumer Workspace.
5. Navigation: Task-oriented Navigation.
6. Components: Softly Elevated Surfaces.
7. Information: Evidence-first Presentation.
8. Motion: Soft & Organic.
9. Responsive: Device-aware Interaction Experience.

## Screen decisions

| Screen | Name | Selected composition | Status |
|---|---|---|---|
| 01 | Overview / Home | Option A — Intent-led Hero | Locked |
| 02 | Retailer Explorer | Option A — Focused Search & Vertical Results | Locked |
| 03 | Retailer Details & Policy Evidence | Option B — Evidence-integrated Policy Facts | Locked |
| 04 | Eligibility Checker | Option A — Guided Multi-step Wizard | Locked |
| 05 | Eligibility Results | Option A — Clear Outcome with Supporting Evidence | Locked |
| 06 | Price Adjustment Checker | Option A — Guided Multi-step Wizard | Locked |
| 07 | Price Adjustment Results | Option A — Clear Outcome with Supporting Evidence | Locked |
| 08 | My Activity | Option E — Compact Activity Ledger | Locked |
| 09 | About & Data Sources | Option B — Data Sources Directory | Locked |
| 10 | Developer Lab / MCP Explorer | Option A — Split-pane MCP Workbench | Locked |

## Technical decisions

- Frontend: React + TypeScript + Vite.
- Backend: Python + FastAPI.
- REST is the core consumer integration.
- MCP is a separate developer feature and is not a dependency for consumer workflows.
- No database/authentication in V1.
- Browser-local bounded My Activity only.
- No receipt/OCR/email ingestion or personal data capture.
- No actual retailer submissions, claim filing, notifications or payments.
- No dataset export or redistribution.
- Provider key is backend-only.
- Provider success responses and MCP schemas must be inspected before mapping; do not invent response fields.
