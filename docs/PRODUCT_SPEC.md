# PolicyPilot — Product Requirements & Scope

**Version:** 1.0  
**Status:** Locked for V1 implementation  
**Product:** PolicyPilot  
**Provider:** Pricemend REST API and remote MCP server  
**Product type:** Independent consumer-facing demonstration application

## 1. Product intent

PolicyPilot helps consumers understand retailer policies and explore purchase-related options through identifiable, sourced policy information. The product also demonstrates a practical full-stack integration with Pricemend's REST API and MCP server.

The product's promise is clarity, not guaranteed outcomes: show what information is available, where it came from, what it means, and what remains unknown.

## 2. Primary consumer jobs

1. Understand a retailer's return, fees, conditions and price-adjustment policy.
2. Check return eligibility for a purchase using supported inputs.
3. Check whether a price change may create a price-adjustment opportunity or an alternative described by the provider.

Secondary consumer job: review recent local interactions in My Activity.

Support job: understand provider/source attribution, evidence, data handling and limitations.

Developer job: inspect an approved set of live-discovered Pricemend MCP tools and execute safe read-oriented tools from a schema-driven workbench.

## 3. V1 included

- Overview/home.
- Retailer search/explorer and retailer detail with evidence.
- Guided return eligibility checker and evidence-led result.
- Guided price-adjustment checker and clear outcome result.
- Browser-local My Activity with user-controlled clear action.
- About & Data Sources transparency page.
- Separate Developer Lab / MCP Explorer.
- Python/FastAPI backend proxying Pricemend calls.
- React/TypeScript frontend.
- Typed normalized domain models and adapter layer.
- Tests, setup instructions and deployment-ready configuration.

## 4. V1 excluded

- User registration/login/profile or cross-device accounts.
- Server-side user history database.
- PostgreSQL, Redis, Celery or background job infrastructure.
- Receipt scanning/OCR or email ingestion.
- Uploading/storing receipts, order numbers, payment data or customer PII.
- Actual retailer return/refund/price-adjustment submission.
- Claim filing, retailer contact, email sending or notifications.
- Payment, subscriptions or billing.
- Full AI chatbot/conversational agent.
- Bulk dataset download, resale, or redistribution.
- Generic execution of all discovered MCP tools.
- Unrelated tariff, recall, dispute, underwriting or merchant-risk product areas.

Do not add excluded scope without an explicit product-owner decision.

## 5. Product behavior principles

- Evidence before assertion.
- The provider's returned semantics take precedence over UI convenience.
- Successful API transport is not the same as verified policy or positive eligibility.
- Unknown, missing, null, no-window-published, unchecked, conflicting and failed states are distinct.
- Never convert null to zero or missing to false.
- No invented confidence percentages, return periods, fees, source URLs, quotes, retailer logos, counts or savings.
- Preserve exact canonical retailer IDs through every workflow.
- Display an informational assessment, not a promise of refund/approval.
- Do not silently call provider APIs on every keystroke.

## 6. Product routes

| Route | Screen |
|---|---|
| `/` | Overview |
| `/retailers` | Retailer Explorer |
| `/retailers/:retailerId` | Retailer Details & Policy Evidence |
| `/eligibility` | Eligibility Checker |
| `/eligibility/results` | Eligibility Results (or approved transient state) |
| `/price-adjustment` | Price Adjustment Checker |
| `/price-adjustment/results` | Price Adjustment Results (or approved transient state) |
| `/history` | My Activity |
| `/about` | About & Data Sources |
| `/developer/mcp-lab` | Developer Lab / MCP Explorer |

## 7. Product assumptions and gates

- Use API operations only after live contract inspection, including sanitized response samples.
- Provider data usage and cache behavior must comply with current Pricemend terms.
- API key is optional only for supported open/example flows; real coverage depends on account access. UI must explain limits where relevant.
- MCP is an isolated developer feature and is not required for core consumer screens.
- No database is required for V1.

## 8. Demo definition of done

A reviewer can launch the product locally, search a retailer, inspect its returned policy/evidence, run return and price-adjustment assessments against real supported API operations, inspect a safe MCP tool call, review/clear local activity, and read clear setup/data-source disclosures. Unsupported operations must fail honestly rather than display mock success.
