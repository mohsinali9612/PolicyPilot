# PolicyPilot — Pricemend REST API Integration Contract

**Status:** Endpoint/input contract inspected from official public docs/OpenAPI on 2026-12-26; successful response payload mapping remains a mandatory implementation-time task.  
**Base URL:** `https://pricemend.com`  
**OpenAPI:** https://pricemend.com/openapi.json

## 1. Source-of-truth order

1. Current live OpenAPI document and actual live request/response behavior.
2. Current official Pricemend API documentation.
3. Sanitized response fixtures from controlled smoke tests.
4. This document as a project integration summary.

Fetch OpenAPI at the start of implementation and compare it to the snapshot in `API_RECONNAISSANCE_2026-12-26.md`. If it changed, update this contract and screen mappings before coding. Do not treat a 2026-12-26 snapshot as immutable.

## 2. Core operation map

| Feature | Pricemend method/path | Purpose |
|---|---|---|
| Search retailer | `GET /v1/search` | Fuzzy retailer name resolution. Required `q`; optional `country`. |
| Browse/filter directory | `GET /v1/retailers` | Filter by `country`, `remedy`, `confidence`, `price_checkable`; separate from search. |
| Read retailer policy | `GET /v1/retailers/{retailer_id}` | Full retailer policy record; optional `category`, `categories`, `format`. |
| Check return eligibility | `GET /v1/eligibility` | Required `store`; optional purchase date, category, condition, member tier, channel fields. |
| Return deadline | `GET /v1/deadline` | Required `store` and `purchased`; optional channel/member. Use only when needed. |
| Read price-adjustment rules | `GET /v1/price-adjustment` | Optional `country`, `store`; policy lookup, not purchase-specific check. |
| Assess price drop | `POST /v1/price-check` | Required retailer, price paid, purchase date, plus current price or product URL; optional channel/member. |
| Coverage metadata | `GET /v1/coverage` | Live data coverage/confidence metadata if explicitly used on About page. |

## 3. Request mapping

### Retailer search

`GET /v1/search?q={query}` with optional `country`. Search must be explicit-submit. Map actual `matches` or any returned shape only after inspecting a real response. Preserve the exact canonical ID returned by provider.

### Retailer detail

`GET /v1/retailers/{retailer_id}`. Optional query parameters include `category`, `categories=true`, and `format=ucp`. Use the default provider record for consumer policy presentation unless a category query is explicitly required. Preserve field provenance and null semantics.

### Return eligibility

`GET /v1/eligibility` includes required query `store`, with optional `purchase_date` or `purchased`, `item_category` or `category`, `condition`, `member_tier` and `channel`. Verify which alias is preferred in current docs and actual response behavior. UI fields are limited to what is useful and supported; do not add order IDs/receipt fields not required by this endpoint.

### Price-adjustment policy

`GET /v1/price-adjustment` with optional `store` and/or `country`. This is policy discovery. Do not present it as a purchase-specific verdict.

### Price check

`POST /v1/price-check` request model observed as `PriceCheckIn`:

```json
{
  "retailer_id": "<canonical-id>",
  "price_paid": 123.45,
  "purchase_date": "YYYY-MM-DD",
  "current_price": 99.99,
  "channel": "online",
  "member": false
}
```

Alternatively the price input may use `product_url` instead of `current_price`; verify provider validation. Do not send both without a reason. The displayed OpenAPI describes returned verdict labels: `adjustment_available`, `adjustment_window_closed`, `return_and_rebuy`, `no_drop`, `price_unknown`, `no_route`. Map each to consumer language only after inspecting the actual complete result payload and associated fields.

## 4. Response normalization

Create typed Pydantic domain models for:

- Retailer search match.
- Retailer identity.
- Policy fact/evidence/provenance.
- Eligibility assessment.
- Price-adjustment policy.
- Price-check assessment.
- Provider error.

These must be based on actual response fixtures, not guessed from the UI. Preserve raw provider fields internally only when useful for mapping/debugging; never return secrets or full raw objects to the client by default.

Normalize confidence/provenance values without changing their meaning. The public OpenAPI describes values such as `confirmed`, `declared`, `archived`, `no_window_published`, `statutory`, `sourced`, `unsourced`, `unchecked`. Treat the set as extensible; unknown values should remain unknown and not crash rendering.

### Null and missing semantics

- `null` is not zero.
- Absent is not false.
- `no_window_published` is not the same as missing source data.
- `unchecked` is not the same as source failed.
- `archived` is not current confirmation.
- Transport failure is not a negative decision.
- Provider success is not automatically a positive decision.

## 5. Call budget and efficiency

Avoid duplicate user-triggered calls. Do not search on every keystroke. Avoid calling both eligibility and deadline endpoints if the primary response already includes a usable deadline. Avoid repeated retailer detail reads caused by re-render. Use short-lived in-memory/browser query caching only where allowed and avoid server-side persistent record caching by default.

## 6. Testing strategy for integration

1. Fetch current OpenAPI and record a hash/date in a sanitized recon note.
2. Call public no-key search and one or more open example-retailer records only within current free limits.
3. Test one retailer detail, one return eligibility request, one price-adjustment policy lookup and one price-check assessment if test inputs can be prepared safely.
4. If an operation is inaccessible without a key, do not fake its result. Record the access limitation.
5. Save sanitized fixtures. Use fixtures for unit/contract tests and `respx` for deterministic HTTP behavior tests.
6. Test 401/403/404/422/429/5xx/timeouts/invalid JSON/schema drift.

## 7. Frontend contract

The frontend consumes PolicyPilot-normalized response models only. It must not know Pricemend endpoint paths, authentication header names or raw confidence field semantics beyond the normalized enum/type contract documented by the backend.

---

## 8. Verified live contract (2026-12-27, keyless)

This section supersedes the "pending" wording above. OpenAPI 3.1.0, API version 1.1.0, SHA-256 `8e63f228c35055a1377849bfae66103f3e0b1b38b78497fc3f25567a303e73c3`. Paths and request fields match the 2026-12-26 snapshot; success responses are still untyped in OpenAPI. Shapes below come from live calls; sanitized fixtures are in `backend/tests/fixtures/pricemend/`.

### Access

- Keyless: full records for 50 example stores only (`GET /v1/examples`), **25 calls a day per address**. `/v1/search` counts against it; `/v1/coverage` answered after the limit was hit.
- Not an example store, no key: `401`. Limit reached: `429`.

### Error envelope

All errors are `{"detail": string}`; 400 and 422 may add `parameters: string[]` and `reference`. Observed: 400 (missing current price; category on a store with no category table; bad `channel`), 401, 404, 422, 429. Not observed: 403, 5xx. `detail` text is provider wording: log-safe handling only, do not show it raw.

### `GET /v1/search`

`{query, matches: [{id, name, country, supported_in_app}]}`. No match is `200` with `matches: []`.

### `GET /v1/retailers/{id}`

Flat record: `id, name, country, currency, remedy ("adjust" | "return" | null), window_days, window_source ("retailer" | "unlimited" seen), no_deadline, window_anchor, restocking_fee (string|null), return_shipping_fee, fee_notes, member_window_days, member_tier, receipt_rule, opened_condition, online_vs_instore, drop_within_days, applies_in_store, applies_online, excludes_prior_discount, excludes_final_sale, once_per_item, summary, exclusions, notes, confidence, archived_on, source, quote, price_adjustment_quote, price_adjustment_days, price_adjustment_url, price_adjustment_excludes [{name, quote}], price_adjustment_rules, competitor_match (bool|null), holiday_extension, price_adjustment_read_on, excludes_black_friday, stated_by_retailer: string[], sources: string[], price_checkable, reviewed, source_watch`.

- `source_watch.pages[]`: `{covers, url, status, last_checked, page_changed_on}`; `status` is `quote_confirmed`, `no_change_seen`, `changed_pending_review` or `not_machine_readable` (definitions returned in `source_watch.meaning`).
- Category stores add `categories_available: string[]` and `category_windows: [{name, days, quote}]`.
- `reviewed` = date the provider read the record. `source_watch.last_checked` = last automated page check. Neither is our retrieval time.
- `quote` is one sentence about the return window. Do not attach it to fees, receipt or condition facts.

### `GET /v1/eligibility`

`{store, name, country, currency, purchased, channel, item_category, condition, member_tier, applies, eligible (bool|null), deadline, days_left, expired, window_days, window_source, standard_deadline, remedies: string[], remedy, action, fees, receipt_rule, opened_condition, online_vs_instore, price_adjustment{adjusts, window_days, deadline, matching_rules, competitor_match, exclusions}, holiday_extension, season, source{sources, confidence, reviewed}, note}`.

- `eligible: null` occurs (category store without a category) and means unknown.
- `channel` accepts only `online` / `in_store`.

**Provider inconsistency (must handle).** For stores whose record has `no_deadline: true` (two of the examples), eligibility returned `window_days` and `deadline` equal to the **price-adjustment** window (Nordstrom: record `window_days: null`, "no time limits for returns"; eligibility `window_days: 10`, `deadline` +10 days, `eligible: true`, `window_source: "policy"`). Showing that as a return deadline would tell a shopper an unlimited return closes in 10 days. **Rule:** the eligibility service also reads the retailer record; when `no_deadline` is true it must not present `deadline`, `days_left`, `window_days` or `expired` as return facts. Cost: one extra provider call per assessment.

### `GET /v1/price-adjustment?store=`

`{retailers: [...], count, adjust, return_and_rebuy, note}`. Each row carries policy fields plus `window`, `matching_rules`, `exclusions`, `adjusts`, `action`. Null exclusions mean unstated or unread.

### `POST /v1/price-check`

`{retailer_id, name, currency, price_paid, current_price, difference, dropped, verdict, entitled_to_difference, amount, claim_deadline, days_left, action, price_adjustment{remedy, adjustment_window_days, quote, source, read_on, rules, exclusions, once_per_item, excludes_prior_discount, excludes_final_sale}, fallback{route, return_deadline, deadline_is_earliest, open, return_window_days, quote, sources, note}, confidence, price_read{from, url, note}}`.

| `verdict` | Observed | PolicyPilot outcome |
|---|---|---|
| `adjustment_available` | yes (`amount` = difference) | opportunity identified |
| `return_and_rebuy` | yes (`entitled_to_difference: false`) | opportunity identified, labelled as return-and-rebuy, never as a refund of the difference |
| `no_drop` | yes (`amount: 0`) | no opportunity |
| `no_route` | yes | no opportunity |
| `price_unknown` | yes (`current_price: null`, `dropped: false`) | insufficient information. `dropped: false` here does **not** mean no drop |
| `adjustment_window_closed` | **not observed** | documented name only; map to no opportunity, verify with a key |
| anything else | - | inconclusive |

- Neither `current_price` nor `product_url` gives `400`, confirming the conditional requirement.
- `product_url` pricing works only for `price_checkable` stores; otherwise `price_unknown`. V1 asks for `current_price`.
- `fallback.sources` can be a third-party page; show it as that fallback's source, not as the retailer's.

### `GET /v1/coverage`

`{counts, reviewed, countries: [{country, name, stores}], price_checkable_stores, confidence_meaning}`. Provider definitions: `confirmed` read from the retailer's own page; `statutory` set by law; `sourced` third-party summary; `unsourced` nothing to point at; `unchecked` page not read yet. `declared`, `archived`, `no_window_published` are counted but not defined there.

### Terms (re-read 2026-12-27)

Unchanged from section 3 of `DATA_AND_SECURITY.md`. Keyless and trial access are "for evaluating Pricemend".

### Still open

Key-based access and quota; `adjustment_window_closed`; 403/5xx shapes; `channel`/`member` effect on price-check; behaviour with a non-null `item_category`.

## 9. Keyed verification (2026-12-27, trial key)

- Trial: 200 calls, expires 2027-01-10. `GET /v1/usage` reports the count.
- `adjustment_window_closed` observed.
- New undocumented verdict `adjustment_window_unstated` (`entitled_to_difference: true`, no deadline): opportunity.
- `category_windows` is returned only with `?categories=true`; the plain record has `categories_available` alone. The backend always asks for it.
- `window_source: "season"` with a `season` object `{purchase_from, purchase_to, claim_by, replaces_window, quote, source}`: `window_days` is not shown, and the season is quoted only when its `claim_by` equals the deadline.
- A non-example retailer (`best_buy_ca`, confidence `unsourced`) maps, with most facts not provided.

- Observed live 2026-12-29 (Costco, no category): `no_deadline: true`, record `window_source: "varies_by_category"`, two 90-day categories; eligibility returns `eligible: null` with `window_source: "price_adjustment"` and that date in `deadline`. The backend never shows such a date as a return deadline.
