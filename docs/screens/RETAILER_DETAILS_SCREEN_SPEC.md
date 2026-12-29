# Screen 03 — Retailer Details & Policy Evidence

**Status:** Design locked  
**Selected composition:** Option B — Evidence-integrated Policy Facts  
**Route:** `/retailers/{retailerId}`  
**Primary purpose:** Explain a retailer's returned policy facts and the evidence/provenance supporting them.

## 1. Locked composition

A spacious, vertically flowing reading page with four layers: retailer identity, policy information, evidence and contextual actions. Evidence is presented beside the relevant policy fact, not hidden in a distant references panel. Do not use a multi-pane evidence sidebar or a dense category dashboard.

## 2. Retailer identity

- Display the provider-returned retailer name.
- Show country/region/domain only when supplied and useful.
- Keep the canonical retailer ID internal unless the developer area is being used.
- Use a logo only when a verified asset is available and approved; otherwise use a typographic identity treatment.
- Do not invent retailer rating, review count, coverage score, policy freshness or logo.

## 3. Policy groups

Organize returned policy facts into these presentation groups when data exists:

1. Return Policies.
2. Fees and Charges.
3. Price-adjustment Policies.
4. Conditions and Exceptions.

These are frontend presentation groups, not a claim that the API exposes four independent datasets. Render only groups supported by the returned record. Use `GET /v1/retailers/{retailer_id}`; use its supported `category` or `categories=true` query parameters only after confirming actual behavior and response shape.

## 4. Policy fact and evidence pattern

A policy fact may include:

- Consumer-readable label.
- Returned value (preserve null as unknown/not provided; never turn null into zero).
- Plain-language explanation that does not change the provider's meaning.
- Confidence/provenance value, preserving provider semantics.
- Source type, URL, quoted excerpt/sentence, or source-read timestamp only when actually returned.
- Category/applicability and conditions only when returned.
- Source-watch status/last-checked timestamp only when returned and understood.

Keep evidence adjacent to the fact. Provide a restrained expand/collapse for long excerpts or technical metadata; source URLs must be real returned URLs, never fabricated. If the provider does not supply evidence for a fact, say that supporting source evidence was not returned rather than creating it.

### Confidence and status semantics

Pricemend's OpenAPI description lists confidence values including `confirmed`, `declared`, `archived`, `no_window_published`, `statutory`, `sourced`, `unsourced`, and `unchecked`. Preserve the original semantic distinction. Do not convert all values into a binary `verified`/`unverified` badge or imply that an API fetch itself confirms a retailer's current policy.

Distinct states must remain distinct: field absent, explicitly null, no window published, not checked, unchecked, source unavailable, archived source, conflict, request failure. Never infer one state from another.

## 5. Category-specific rules

Keep category-specific policy facts attached to the category to which they apply. A general rule must not silently override a category-specific rule. If precedence is not explicitly supplied by the provider, show both with a clear applicability explanation or surface the conflict.

## 6. Contextual actions

Offer contextual links when meaningful:

- `Check return eligibility` → `/eligibility` with exact retailer ID preselected.
- `Check a price adjustment` → `/price-adjustment` with exact retailer ID preselected.

Do not imply an assessment will succeed merely because the action is available. The workflows may accept incomplete policy data but must explain the limitation.

## 7. States and failure handling

Support loading, complete, partial, no policy facts, source metadata missing, retailer not found, provider unavailable, and malformed/unexpected response. A failed request is not a policy finding. Offer retry without duplicating navigation context.

## 8. Components

Suggested components: `RetailerDetailsPage`, `RetailerIdentityHeader`, `PolicyGroup`, `PolicyFact`, `EvidencePreview`, `EvidenceMetadata`, `CategoryRule`, `RetailerDetailActions`. Backend normalization must isolate provider-specific data shape.

## 9. Acceptance criteria

- [ ] Every displayed policy fact is grounded in an actual response.
- [ ] Source metadata is adjacent to the fact it supports.
- [ ] Confidence, freshness, applicability and provider retrieval time are not conflated.
- [ ] Null, missing, not published, unchecked, archived and failed states remain distinguishable.
- [ ] Category-specific rules retain their scope.
- [ ] Contextual assessment links preserve the exact retailer ID.
- [ ] No fake source URLs, excerpts, logos, timestamps or confidence scores appear.
