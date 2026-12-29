# PolicyPilot — V1 Acceptance Criteria

## Product

- [ ] The three core consumer tasks are usable end-to-end against real supported provider operations.
- [ ] User-facing content does not promise refunds, eligibility, retailer approval or savings.
- [ ] No V1-excluded capability has been added without approval.
- [ ] PolicyPilot is identified as an independent demo, not affiliated with Pricemend or retailers.

## Design and navigation

- [ ] All ten screen specifications are implemented consistently with locked composition decisions.
- [ ] Warm Contemporary Finance / Mineral Sage / typography system is applied consistently.
- [ ] Consumer navigation is task-oriented and sidebar-free.
- [ ] Developer Lab is separate from consumer navigation.
- [ ] All routes and contextual retailer IDs work.
- [ ] Responsive breakpoints, keyboard, touch, reduced motion and accessibility are verified.

## Data correctness

- [ ] Provider request paths/params come from current contract and tests.
- [ ] Search preserves canonical retailer ID.
- [ ] Policy facts display source evidence only when returned.
- [ ] Confidence/provenance/freshness/applicability are not conflated.
- [ ] Null/missing/unknown/conflict/no-window/unchecked/provider-error states remain distinct.
- [ ] Eligibility and price-check verdicts are mapped only from verified provider fields.
- [ ] No invented source URL, quote, deadline, fee, statistic, count or product detail appears.

## Security and compliance

- [ ] API key remains backend-only and does not enter frontend bundle/browser storage/logs.
- [ ] MCP calls are server-side and allow-listed.
- [ ] Mutating/PII/bulk/unrelated tools are excluded.
- [ ] No receipt/customer/order/payment data is collected in V1.
- [ ] Provider records are not redistributed or cached beyond current terms.
- [ ] Local activity is minimal, bounded and expires per approved policy.

## Engineering

- [ ] Type checks and linters pass.
- [ ] Backend and frontend tests pass.
- [ ] Critical E2E flows pass.
- [ ] Production frontend build succeeds.
- [ ] Backend starts with documented configuration.
- [ ] `.env` and secrets are ignored.
- [ ] README commands are executed and verified.

## Handoff

- [ ] README is accurate for current code.
- [ ] `.env.example` contains placeholders only.
- [ ] API/MCP contract notes record verified endpoints, sanitized response shape and limitations.
- [ ] Known limitations and unsupported flows are documented.
- [ ] Demo URL is provided only when deployed and checked.
- [ ] Reviewer walkthrough can be completed without requiring undocumented setup.
