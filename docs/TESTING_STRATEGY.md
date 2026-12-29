# PolicyPilot — Testing & Quality Strategy

## 1. Quality gates

Run all relevant checks before marking a milestone complete:

- Ruff format/lint and Python type checks where configured.
- Backend pytest unit/integration tests.
- Frontend ESLint/TypeScript checks.
- Frontend Vitest/Testing Library component tests.
- Playwright end-to-end critical flows.
- axe-core accessibility checks and Lighthouse audit.
- Production frontend build and backend startup smoke test.

Document exact commands in README. Do not report a test as passed unless it was actually run.

## 2. Backend tests

- Pydantic request validation.
- Provider adapter request paths, params, headers and mapping.
- Response normalization for real sanitized fixtures.
- Null/missing/unknown/conflicting fields.
- Confidence values, including unknown future values.
- Provider statuses: 401/403/404/422/429/5xx, timeout, invalid JSON and unexpected schema.
- API key not echoed in response or logs.
- MCP connection and schema discovery behavior.
- MCP allow-list enforcement and server-side schema validation.
- No automatic unsafe retries.

Use deterministic mocked HTTP in the test suite (for example `respx`). Live provider calls should be a manual/small smoke-test suite, not run on every test execution.

## 3. Frontend tests

- Overview navigation and truthful first-use empty state.
- Retailer explicit-submit search, loading/no-results/error states, stale-request suppression and canonical ID navigation.
- Retailer detail with evidence present/missing/null/unchecked/conflict.
- Eligibility wizard step validation, back/next persistence, review and submission/error transitions.
- Eligibility results semantic states.
- Price adjustment wizard fields map to confirmed provider schema; conditional price input path.
- Price-adjustment result verdict mapping, including `price_unknown` and `no_route`.
- My Activity storage failure, expiry, clear confirmation and safe rendering.
- About disclosures do not invent metadata.
- MCP workbench tool schema rendering, blocked tools, validation, output and errors.

## 4. End-to-end journeys

1. Overview → retailer search → retailer details → eligibility wizard → result.
2. Overview → price-adjustment wizard → result.
3. Retailer details → price-adjustment wizard with exact retailer preselected.
4. Activity metadata appears after a completed action; reload; expiry and clear behavior work.
5. About & Data Sources presents truthful provider/independence/privacy disclosures.
6. Developer Lab connects, discovers, selects an approved tool, validates input, executes and displays result; excluded tool cannot be called.

## 5. Accessibility

- Keyboard-only completion of every consumer and developer task.
- Visible focus and logical focus order after wizard step changes.
- Accessible labels, descriptions and error associations.
- Screen-reader announcements for loading, results and MCP execution state.
- Dialog focus trapping/restoration only where appropriate; no keyboard traps.
- Reduced-motion behavior.
- Responsive reflow at 320 CSS px and zoom checks.
- Automated axe-core plus manual VoiceOver/NVDA spot checks where available.

## 6. Visual and performance

- Check all locked typography and Mineral Sage tokens.
- Verify actual text/background contrast for each component state.
- Avoid layout shifts from loading states and font swaps.
- Test common desktop, tablet and mobile widths.
- Lighthouse target: strive for strong accessibility/best practices/performance; do not hard-code a numerical score as achieved unless measured.

## 7. Fixture policy

Use sanitized, explicitly labelled provider response fixtures for tests. Never present fixture data as live results in the deployed demo. Any mock mode must be visibly labeled and disabled by default in production.
