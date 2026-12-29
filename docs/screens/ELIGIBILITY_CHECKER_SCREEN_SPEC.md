# Screen 04 — Eligibility Checker

**Status:** Design locked  
**Selected composition:** Option A — Guided Multi-step Wizard  
**Route:** `/eligibility`  
**Primary purpose:** Collect the verified purchase context required to assess a retailer's return eligibility.

## 1. Locked composition

A three-step wizard followed by a separate submission/processing state and a dedicated results experience. Processing and results are not extra form steps.

1. **Purchase Information** — retailer, purchase date and supported purchase context.
2. **Item Details** — category and condition information only when supported/required.
3. **Review & Confirm** — a readable review of exactly what will be submitted, with edit links.

The wizard must be consistent with Screen 06's guided multi-step wizard while preserving the distinct purpose and fields of each workflow.

## 2. Entry points and retailer context

- From Overview, the consumer begins without a selected retailer and uses the shared retailer search.
- From Retailer Details, preselect the exact canonical retailer ID.
- A retailer change invalidates/revalidates retailer-dependent values and policy context. Never carry category/condition options across retailers without verifying applicability.
- Preserve exact retailer ID through all steps and the backend request.

## 3. Provider operation and verified input mapping

The current public Pricemend OpenAPI describes `GET /v1/eligibility` with required `store` and optional query fields including `purchase_date` (or the documented alias `purchased`), `item_category` (or `category`), `condition`, `member_tier` and `channel`. The docs page also describes return and price-adjustment decision information in the response.

Before implementation, inspect the current OpenAPI and actual successful response examples. Do not assume every optional field should be shown to the consumer. Expose only the information required for a useful, supportable assessment. Candidate UI concepts are:

- retailer (required selection)
- purchase date (required by product flow; confirm current endpoint behavior)
- purchase channel, only if useful and supported (`online` / `in_store` values must match current schema)
- item category, if supported and applicable
- item condition, if supported and applicable
- member tier, only if needed and represented safely

The above are mapping candidates, not a license to invent choices or enums. Build option lists from verified provider constraints and policy-specific behavior. If the API accepts arbitrary strings but the UX needs a controlled list, define and document a conservative mapping based on actual provider examples; do not silently send unsupported labels.

Do not require order ID, product name, delivery date, receipt, customer identity or purchase amount unless actual assessment behavior and provider schema require them.

## 4. Step validation and review

- Use React Hook Form + Zod or an equivalent typed approach.
- Validate the active step before moving forward; validate the complete payload before submission.
- Keep draft state while navigating Back/Next.
- Review screen shows consumer-readable labels and exact selected values; omit internal parameter names and API IDs.
- Allow editing a specific step from the review screen.
- Explain that the result is an informational assessment and the retailer makes the final decision.

## 5. Submission

- Prevent duplicate submissions.
- Preserve user input on provider timeout or failure.
- A provider validation response must be distinguished from a transport/service error.
- A successful HTTP response is not automatically an `eligible` finding; map documented semantic fields only.
- Do not retry a request automatically unless idempotency/safe retry behavior is confirmed.
- Do not discard input if a result is incomplete or unknown.

## 6. Results

Route to Screen 05 — Eligibility Results using a normalized PolicyPilot assessment model. Keep the result states distinct: eligible/possible opportunity, not eligible/no opportunity, insufficient information, inconclusive/unknown, and provider unavailable/error. Do not infer a result from status code alone.

## 7. Components

Suggested components: `EligibilityWizardPage`, `EligibilityWizard`, `EligibilityProgress`, `PurchaseInformationStep`, `ItemDetailsStep`, `AssessmentReviewStep`, `RetailerContext`, `WizardNavigation`, `SubmissionState`. Keep form schema and provider request mapper separate.

## 8. Responsive and accessibility

- Desktop form max-width approximately 680px, centered; tablet/mobile stack fields.
- Use real labels and appropriate date controls; errors associate with fields.
- On step transition, move focus to the new step heading and announce e.g. `Step 2 of 3: Item Details`.
- Keep actions reachable without forcing excessive scroll; respect keyboard and touch interactions.

## 9. Acceptance criteria

- [ ] Three input steps and separate processing/results states.
- [ ] Exact retailer ID retained.
- [ ] Only verified provider-supported fields/options are shown and submitted.
- [ ] Changing retailer clears/revalidates dependent fields.
- [ ] Review matches the actual outgoing normalized request.
- [ ] Technical failure is never mapped to ineligibility.
- [ ] State is preserved on recoverable errors.
- [ ] Keyboard, screen-reader and mobile workflows are supported.
