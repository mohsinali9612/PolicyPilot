# PolicyPilot — Demo, Deployment & Submission Handoff

## 1. Demo goals

The demo should let a reviewer quickly experience a coherent consumer product and inspect the developer integration. Prioritize a working end-to-end slice over decorative or mocked completeness.

Recommended reviewer walkthrough:

1. Open Overview and understand the three consumer tasks.
2. Search a retailer and open its policy details.
3. Inspect a policy fact and its provenance/evidence (where supplied).
4. Complete a return eligibility check using supported inputs.
5. Complete a price-adjustment check using supported inputs.
6. Open My Activity and clear local activity.
7. Open About & Data Sources and inspect disclosures.
8. Open Developer Lab, select an approved MCP tool, execute it and inspect the structured/raw output.

## 2. Local setup

The final README must contain exact, tested steps. Expected structure:

1. Install supported Python and Node.js versions.
2. Copy `.env.example` to backend `.env`.
3. Add the Pricemend API key only to backend `.env` when provided; supported public example-store flows may work without a key.
4. Create Python virtual environment and install backend dependencies.
5. Install frontend dependencies.
6. Run backend and frontend in separate terminals.
7. Open the documented local frontend URL.
8. Run tests, lint/typecheck and production build.

Do not claim commands were tested if they were not executed.

## 3. Deployment

- Frontend may be deployed to a static frontend host; backend must be deployed to a Python-compatible service.
- Use HTTPS and configure exact CORS origins.
- Store API key and MCP config in deployment secrets, never frontend environment variables.
- Set request timeouts, rate controls and health checks.
- No production deployment or external account/service creation without explicit user approval.
- Do not use a fake/placeholder demo URL in the submission.

## 4. Submission package

Include:

- CV/resume as separately provided by the user.
- A concise explanation of what was built and which Pricemend capabilities were integrated.
- Demo link only after it is live and tested.
- README/setup instructions.
- Optional short screen recording captured from the actual running demo.

Clearly state what is and is not supported. Do not claim a feature was integrated if it is only a mock.

## 5. Final review checklist

- [ ] Live provider-backed flows work with current key/access tier.
- [ ] MCP tool schema and allow-list are verified.
- [ ] App has no exposed secrets.
- [ ] Provider terms and cache policy are followed.
- [ ] Local history behaves as disclosed.
- [ ] No mock response is presented as live.
- [ ] Responsive/accessibility pass is complete.
- [ ] README setup steps tested from a clean checkout.
- [ ] Deployment URL and reviewer walkthrough validated.
