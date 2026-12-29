# Screen 05 — Eligibility Results

**Status:** Design locked  
**Selected composition:** Option A — Clear Outcome with Supporting Evidence  
**Route:** `/eligibility/results` (or a transient result route/state approved by routing architecture)  
**Primary purpose:** Explain the return-eligibility assessment, supporting policy evidence and consumer next steps.

## 1. Locked composition

Use a clear outcome at the top, followed by a concise reason, supporting policy facts and evidence, conditions/limitations, and practical next steps. The result should be immediately understandable, but never oversimplified into an unsupported green/red verdict.

## 2. Information hierarchy

1. Retailer identity and assessment context.
2. Prominent outcome and plain-language explanation.
3. Key return-window/deadline facts, only when returned and relevant.
4. Applicable policy conditions, category rules, fees and exceptions.
5. Evidence and provenance adjacent to the relevant facts.
6. Assessment limitations and missing information.
7. Next actions and start-another-check affordances.

## 3. Outcome model

The backend must normalize verified provider fields into a stable domain model. Do not rely on guessed response keys. Support these consumer-facing semantic states:

| State | Required treatment |
|---|---|
| Eligible / opportunity indicated | Explain exactly which returned rule or conditions support the assessment. Do not promise acceptance by the retailer. |
| Not eligible / no opportunity indicated | Explain the provider-returned reason when one exists. Do not invent a reason. |
| Insufficient information | Identify which required information is absent, if the provider makes that clear. |
| Inconclusive / unknown | State that the available policy or assessment data does not support a definitive conclusion. |
| Provider unavailable | Explain a technical/service problem separately from the policy decision. Preserve inputs and allow a safe retry. |

A null value must not become zero. Missing fields must not be interpreted as false. HTTP success is not equivalent to eligibility; HTTP failure is not equivalent to ineligibility.

## 4. Policy evidence

Display provider-supplied rule text, quote/excerpt, source URL, confidence/provenance, last-read/source-watch time, category applicability and fees only when those facts are returned and their meaning is verified. Keep the evidence beside the claim. Preserve original confidence semantics such as confirmed, declared, archived, statutory, sourced, unsourced or unchecked; do not collapse them into an invented score.

## 5. Deadline and timing

If a deadline is returned by the eligibility operation, show it with its anchor/context (purchase date or delivery date) only if the API identifies the anchor. The separate `GET /v1/deadline` operation may be used only if the response from the primary assessment does not provide the required deadline and the extra provider call is justified. Avoid unnecessary duplicate paid calls.

Never calculate or infer a deadline with a locally invented return period. Do not claim that a retailer will accept an item or refund the consumer.

## 6. Next actions

Possible actions, shown only where appropriate:

- Review the retailer's full policy.
- Start a new eligibility check with corrected details.
- Explore price adjustment for the same retailer.
- Visit a retailer-supplied official return-policy link only if the provider returned a real URL.

Do not file/submit a return, send emails, or create a claim in V1.

## 7. States and responsive behavior

Support loading, complete, partial evidence, insufficient data, conflicting rules, retailer unavailable, provider error and expired/transient result state. Use a readable vertical layout; mobile keeps evidence next to the related fact. Do not use a dense dashboard or separate evidence sidebar.

## 8. Acceptance criteria

- [ ] Result hierarchy leads with a consumer-readable outcome.
- [ ] All claims are grounded in verified provider fields.
- [ ] Evidence appears adjacent to its policy fact.
- [ ] Null, missing, unknown, conflict and provider failure remain distinct.
- [ ] No locally invented deadline/window or guaranteed refund language.
- [ ] Relevant actions preserve retailer context.
- [ ] Layout and evidence remain usable on mobile and with assistive technology.

---

## Addendum — verified provider behaviour (2026-12-27)

- `eligible: null` maps to Inconclusive.
- When the retailer record has `no_deadline: true`, show no return deadline or day count, even though eligibility returns them (they match the price-adjustment window). See `API_INTEGRATION.md` section 8.
- Price-adjustment dates appear only under price adjustment, never as the return deadline.
