# Pricemend API & MCP Reconnaissance — 2026-12-26

**Status:** Public documentation inspected; live successful response payloads and live MCP tool schemas still require implementation-time verification.  
**Purpose:** Provide grounded integration direction without treating public documentation as a substitute for request/response smoke tests.

## 1. Official references inspected

- API documentation: https://pricemend.com/docs
- OpenAPI 3.1 document: https://pricemend.com/openapi.json
- MCP server information: https://pricemend.com/mcp
- Terms of use: https://pricemend.com/terms

The current OpenAPI document reports version `1.1.0` and server `https://pricemend.com`. Documentation can change; Claude Code must fetch and inspect the live OpenAPI file again before implementing request/response mapping.

## 2. Relevant REST operations for PolicyPilot

| User capability | Provider operation | Publicly documented request shape | Integration notes |
|---|---|---|---|
| Retailer fuzzy search | `GET /v1/search` | Required `q`; optional `country` | Resolve canonical retailer IDs. Confirm actual result array and fields from live response. |
| Retailer directory | `GET /v1/retailers` | Optional `country`, `remedy`, `confidence`, `price_checkable` | Distinct from fuzzy search; do not assume it accepts `q`. Use only if a directory/filter interaction is intentionally implemented. |
| Retailer policy record | `GET /v1/retailers/{retailer_id}` | Path ID; optional `category`, `categories`, `format` | `format=ucp` is an optional format; default policy record is preferred for core consumer pages unless needed. |
| Return eligibility assessment | `GET /v1/eligibility` | Required `store`; optional `purchase_date` or `purchased`, `item_category` or `category`, `condition`, `member_tier`, `channel` | Public schema lists string query fields; do not invent enum options. Confirm response semantics with live examples. |
| Return deadline | `GET /v1/deadline` | Required `store` and `purchased`; optional `channel`, `member` | Use only when the primary eligibility payload does not contain sufficient deadline information and an additional call is justified. |
| Price-adjustment policy lookup | `GET /v1/price-adjustment` | Optional `country`, `store` | Retrieves retailer price-drop policy rules; not a purchase-specific assessment. |
| Purchase-specific price check | `POST /v1/price-check` | Required `retailer_id`, `price_paid`, `purchase_date`; also `current_price` or `product_url`; optional `channel`, `member` | OpenAPI describes verdicts including `adjustment_available`, `adjustment_window_closed`, `return_and_rebuy`, `no_drop`, `price_unknown`, `no_route`. Verify actual response payloads. |
| Provider coverage | `GET /v1/coverage` | No parameters | Optional display on About page only if numbers/definitions are labelled and returned live; do not create static coverage claims. |
| Countries/statutory information | `GET /v1/countries` | No required query parameters | Not necessary for V1 unless statutory information is explicitly brought into scope. |

### Important schema details observed

The OpenAPI `PriceCheckIn` schema lists:

- `retailer_id`: required string.
- `price_paid`: required positive number.
- `purchase_date`: required ISO date.
- `current_price`: nullable number.
- `product_url`: nullable string.
- `channel`: enum `online` / `in_store`, default `online`.
- `member`: boolean, default `false`.

The schema does not encode the conditional requirement that at least one of `current_price` or `product_url` be supplied as a formal oneOf constraint in the displayed excerpt. Verify live validation and handle this as a domain-level requirement only after confirming provider behavior.

The `GET /v1/eligibility` OpenAPI lists `store` as required and includes optional alternatives/aliases (`purchase_date` / `purchased`, `item_category` / `category`) alongside `condition`, `member_tier`, `channel`. The consumer interface must not expose every optional parameter merely because it exists.

## 3. Authentication and access

The official docs describe API authentication via either:

- `Authorization: Bearer pm_live_...`
- `X-API-Key: pm_live_...`

Use one configured method consistently. The credential must be stored only in the backend environment. No key in frontend code, browser storage, API responses, screenshots, logs or source control.

The docs page describes a free trial of 200 calls over 14 days. The OpenAPI describes unauthenticated limits and example-store access. Verify the current key status, limits and test budget before repeated smoke testing. Avoid wasteful duplicate calls.

## 4. Response schemas are not fully expressed in OpenAPI

The OpenAPI paths inspected expose generic success-response schema objects for many endpoints rather than complete typed response schemas. This means the public docs/OpenAPI support endpoint and input-contract discovery, but do not fully settle the response shape.

**Mandatory first implementation task:** make a small number of controlled calls against open example retailers and inspect actual JSON responses. If the project owner supplies a trial key, test the same flows with that key only as needed. Save sanitized response fixtures with credentials, personal data and irrelevant retailer record content removed. Keep only examples necessary for tests and mapping.

Do not map guessed JSON fields into TypeScript/Pydantic models. If an endpoint returns a materially different shape than expected, update `API_INTEGRATION.md` and the related screen spec before implementing its UI mapping.

## 5. MCP facts observed from the public page

- Remote MCP endpoint: `https://pricemend.com/mcp`.
- Public page states Streamable HTTP transport.
- The page lists tool names including `find_store`, `store_policy`, `return_deadline`, `eligibility`, `price_adjustment_rules`, `statutory_rights`, `check_price`, `price_history`, `parse_receipt`, `prepare_claim`, `draft_statutory_notice`, `merchant_score`, `compare_offers`, `start_return`, `match_transactions`, `assess_dispute`, `decide_dispute`, `checkout_guardrail`, `ucp_actions`, `evidence_bundle`, `underwriting_quote`, `route_claim`, `checkout_disclosure`, `landed_return_cost`, `check_recall`, `lookup_hts_code`, `search_hts_codes`, `import_duty`, `import_check`, and `coverage`.

This public list is not a substitute for MCP `tools/list`. Tool set, descriptions, input schemas, annotations and behavior must be discovered from the live server at implementation time. Do not hardcode the catalog or assume every tool is safe for a demo.

## 6. Terms and data handling observed

The terms page inspected on 2026-12-26 states, for API/MCP data:

- Returned records may be used to answer the application's own users inside the product.
- Records must not be resold, sublicensed, redistributed as a dataset/feed/API, or used to build/train a competing dataset.
- Retailer IDs may be kept for as long as desired.
- A retailer record may be cached for up to 30 days to serve users, then fetched again.
- When a trial/plan ends, stop using records and delete cached records within 30 days; retailer IDs may be retained.
- No scraping/corpus copying; use the API.

Therefore V1 must not export or redistribute the provider dataset. Local activity may store minimal metadata for at most 30 days; retailer IDs may be retained longer, but the simplest V1 approach is to expire activity rows at 30 days and never persist raw provider responses/evidence. Re-check terms before deployment and before any expanded caching feature.

## 7. Verified versus pending

### Verified from official public references on 2026-12-26

- REST base URL and current OpenAPI version identifier.
- Relevant endpoint paths and public request/query fields summarized above.
- Auth header alternatives.
- Public MCP endpoint and stated transport.
- Public tool-name list.
- Current documented cache/redistribution restrictions.

### Still pending actual implementation-time checks

- Actual JSON success response shapes for search, retailer details, eligibility, price-adjustment policy and price-check.
- Exact confidence/provenance fields and edge-case semantics present on the selected retailers.
- Tool list and input JSON schemas received from live MCP.
- Whether the supplied API key is active and the current rate/usage limit.
- CORS is irrelevant for our server-side access but backend network/TLS reachability and provider rate behavior must be tested.
- Any retailer-specific fields needed for realistic screen fixtures.

Do not describe pending items as verified.
