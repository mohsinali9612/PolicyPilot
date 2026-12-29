# Screen 06 — Price Adjustment Checker

**Project:** PolicyPilot  
**Screen ID:** 06  
**Status:** Design locked; implementation specification  
**Selected composition:** Option A — Guided Multi-step Wizard  
**Primary route:** `/price-adjustment`  
**Related screen:** Screen 03 — Retailer Details & Policy Evidence  
**Related workflow:** Screen 07 — Price Adjustment Results  
**Dependency:** Verified Pricemend API contract and live response examples

---

## 1. Purpose

The Price Adjustment Checker helps a consumer assess whether a retailer's price-adjustment policy may provide an opportunity after a purchase. A price adjustment is not guaranteed merely because a product's price has decreased. The screen must gather only the information required by the verified provider contract, submit a clearly reviewed assessment request, and communicate the returned outcome without overstating it.

This is an informational assessment experience. PolicyPilot does not submit a refund or price-adjustment request to a retailer, negotiate with a retailer, or guarantee that a retailer will honor an adjustment.

## 2. Locked design direction

### Guided Multi-step Wizard

The form has three actual input steps, followed by a separate submission/processing state and the results experience. Processing and results are not additional form steps.

1. **Purchase Information** — establish the retailer and purchase context.
2. **Product & Price Information** — collect product-matching and price information required by the verified assessment contract.
3. **Review & Confirm** — show the exact information to be submitted and allow corrections.

After the consumer confirms, submit once and transition to a distinct processing state. Render the result using Screen 07's result-state specification.

### Design-system alignment

Use the globally locked PolicyPilot design system:

- **Brand direction:** Warm Contemporary Finance.
- **Typography:** Bricolage Grotesque for page and step headings; DM Sans for body, labels, controls and ordinary values; IBM Plex Mono for technical identifiers and compact metadata only. Major monetary values use DM Sans with tabular numerals.
- **Palette:** Mineral Sage. Main sage `#456B5C`; deep mineral `#26352F`; eucalyptus `#91A897`; canvas `#EEF1E8`; soft chalk `#FBFCF7`; border `#D8DED3`; pale eucalyptus `#E2E9DF`; secondary text `#5A695F`. Use approved semantic tokens for success, warning, danger and information.
- **Surfaces:** Softly Elevated Surfaces. Canvas, subtly elevated resting surfaces, moderately elevated primary form/result surfaces and highest-elevation floating overlays. Avoid a card inside a card for every field group.
- **Layout:** Spacious Consumer Workspace. Centered single-column form; no persistent sidebar and no dense dashboard layout.
- **Motion:** Soft & Organic; respect reduced-motion settings.
- **Responsive behavior:** Device-aware Interaction Experience; keyboard, touch, mouse and hybrid inputs are supported.

Do not introduce generic blue SaaS styling, excessive bento grids, unnecessary gradients, decorative charts, or invented retailer logos.

## 3. Entry points and navigation

### From the Overview screen

The consumer chooses “Check a price adjustment” and arrives at `/price-adjustment` with no retailer selected. The first step must provide the retailer-selection experience using the same verified retailer search/detail identity model as the Retailer Explorer.

### From Retailer Details

The consumer selects the contextual “Check a price adjustment” action. The exact selected retailer ID is carried into the workflow and shown as the selected retailer. The consumer may change the retailer through an explicit action.

When the retailer changes:

- Clear or revalidate any retailer-dependent values, policy context, and selections.
- Never silently carry category or product-matching choices into a retailer for which they may not apply.
- Retain only values that are demonstrably independent of the retailer and still valid.
- Require the consumer to review the changed context before assessment.

### Navigation behavior

- Provide a contextual back action to the previous meaningful page.
- The wizard's Back action moves to the preceding form step without discarding valid input.
- The logo returns home.
- My Activity remains available through the global header as defined by the navigation specification.
- Do not add a separate primary navigation item for this step-based workflow.

## 4. Page structure

The page follows this vertical order:

1. Global compact header.
2. Contextual back link where appropriate.
3. Page introduction.
4. Three-step progress indicator.
5. Current step content.
6. Step navigation actions.
7. Supporting explanation and trust context where useful.
8. Global footer.

### Page introduction

Suggested copy:

- Eyebrow: `PRICE ADJUSTMENT CHECK`
- Heading: `Check for a price adjustment.`
- Supporting text: `Share a few details about your purchase to explore whether the retailer's price-adjustment policy may apply.`

Copy must remain careful and non-promissory. Avoid “Get your money back”, “Claim your refund”, or any wording that implies PolicyPilot can submit a claim or guarantee an outcome.

## 5. Step 1 — Purchase Information

### Objective

Identify the retailer and establish the purchase context required by the actual price-adjustment assessment operation.

### Candidate information

The following are conceptual candidates, not confirmed provider fields. Include only fields required or meaningfully supported by the verified API and retailer policy data:

- Retailer (required when not passed from a prior screen).
- Purchase date.
- Purchase channel, if applicable and supported.
- Original purchase price, if required and not collected in Step 2.
- Currency, only if the contract requires explicit currency or does not reliably establish it.

Avoid collecting order IDs, membership status, location, payment method, or other personally identifying/purchase information unless the verified contract makes it necessary for the assessment. Do not add fields merely because they are common in retail forms.

### Retailer selection

- Reuse the established retailer search behavior and result identity model.
- Store the provider's exact retailer ID as the identity key; the display name is not an identifier.
- Where entering from Retailer Details, show the preselected retailer clearly and provide a Change action.
- For ambiguous retailer matches, require deliberate selection; do not auto-select by name alone.
- Display region/domain distinctions only when returned by the provider.

### Date and price input behavior

- Use an accessible date input/date picker for purchase date if that field is supported.
- Do not reject an old purchase based on an assumed policy window. The provider's documented assessment logic or policy information must determine applicability.
- If a price is collected here, use a clearly labelled decimal monetary input and currency context grounded in the retailer/provider data or verified contract.
- Do not assume all retailers use the same currency or decimal precision.
- Preserve entered values when navigating between steps.

## 6. Step 2 — Product & Price Information

### Objective

Capture the minimum product-identification and price information necessary for a meaningful assessment.

### Candidate information

Potential fields may include:

- Product name or identifier.
- Product category.
- Product URL or other product-matching detail.
- Original purchase price, if not collected in Step 1.
- Current/reduced price, if the verified service expects the consumer to supply it.
- Date the lower price was observed, if required.
- Product condition or purchase channel only if relevant to the verified price-adjustment policy or endpoint.

These are not a commitment to expose every field. The API reconnaissance phase must establish the exact request fields, requiredness, accepted formats, enumerations and semantics. The UI must not invent product matching rules, retailer-specific thresholds, price windows or policy exceptions.

### Form behavior

- Explain why each non-obvious field is requested.
- Label optional fields clearly; do not imply optional values affect an assessment unless documented.
- If a field is conditionally required, explain the condition and validate it at the appropriate point.
- Use provider-supported category/condition options only. Do not create free-form enumerations that cannot be mapped safely to the API.
- Use numeric decimal handling that avoids floating-point rounding errors in the frontend; normalize monetary amounts using a decimal-safe representation before backend mapping.
- Never interpret an empty or unknown price as zero.

### Product matching limitations

If the verified provider operation cannot identify a product using the information PolicyPilot collects, do not present the assessment as product-specific. Explain the limitation and follow the provider's supported request flow. Do not fabricate product matches or scrape retailer product pages as a fallback without a separately approved requirement.

## 7. Step 3 — Review & Confirm

### Objective

Give the consumer a transparent final review before sending assessment data.

### Review content

Show all values that will be submitted, grouped into:

- Retailer.
- Purchase information.
- Product and price information.

Use consumer-readable labels. Do not display internal endpoint names, request keys, provider IDs, stack traces or implementation details. A retailer ID may remain internal unless the product specification explicitly requires a technical disclosure.

### Editing

- Each group has an Edit action returning to its corresponding step.
- Editing one group must preserve valid values from the other groups.
- If an edit changes a dependency (for example, retailer), revalidate or clear dependent fields and make that change visible.
- On returning to Review, show the updated values and re-run client-side validation.

### Confirmation language

Suggested note:

`PolicyPilot will use these details to check the available price-adjustment information. The assessment is informational and does not submit a request to the retailer or guarantee an adjustment.`

Primary action copy: `Check price adjustment`.

Do not label the action “Claim adjustment”, “Request refund”, or “Submit to retailer”.

## 8. Submission and processing

### Submission rules

- Submit only after the complete form passes client validation.
- Use one deliberate primary action.
- Disable the primary action while the request is in flight and guard against duplicate submissions in both UI and backend request handling as appropriate.
- Keep the submitted snapshot stable while the request is processing.
- Do not silently mutate the request after submission.
- Do not automatically retry an operation unless its idempotency/retry semantics have been verified.
- A timeout or network failure is a request failure/unknown outcome, not a negative eligibility result.

### Processing presentation

Use a calm, short-lived processing state with an accessible status announcement, for example:

`Checking the available price-adjustment information…`

Avoid fake progress percentages or artificial countdowns. If the operation takes longer, keep the state understandable and provide a safe way to recover without accidentally creating duplicate requests.

### Error distinctions

The UI and backend must preserve the difference between:

- Client-side validation error.
- Provider validation/unsupported-input response.
- No relevant result or no identified opportunity.
- Missing or insufficient information.
- Provider/network timeout or temporary unavailability.
- Authentication/configuration error in the backend integration.
- Unexpected internal error.

Never translate all non-2xx responses into “not eligible”. Never translate a successful HTTP response directly into “eligible”; use documented semantic response fields and values.

## 9. Result handoff to Screen 07

On successful assessment response, navigate/render Screen 07 using the normalized backend result model. Preserve only the data needed to explain the assessment and any supported next step.

The result UI must be grounded in the provider's response. It must not infer eligibility from a manually calculated price difference unless the provider contract and product requirements explicitly define that calculation.

The handoff must preserve:

- Selected retailer identity.
- Relevant submitted purchase/product facts.
- The normalized assessment outcome and any explanation returned by the provider.
- Policy evidence/provenance fields when supplied.
- Any provider-supported next step, condition, limitation or deadline.

If the response does not contain a definitive outcome, Screen 07 must display an unknown/insufficient-information state rather than manufacturing one.

## 10. State management and data handling

- Use React Hook Form for multi-step form state and Zod schemas for validation, with schemas derived from the confirmed contract.
- Keep an internal frontend model separate from the raw provider request schema.
- Backend FastAPI performs authoritative validation and maps the frontend/domain model into the verified Pricemend request.
- Keep API credentials exclusively on the backend.
- Do not persist purchase details, product identifiers or price information to local storage by default.
- In-memory form state is sufficient for V1; a browser refresh may reset an unfinished assessment unless a later product decision explicitly adds safe draft persistence.
- Avoid logging sensitive purchase/product details. Redact request/response payloads from routine logs.
- Do not store provider data longer than the applicable provider terms and the project's data-retention decision allow.

## 11. Responsive behavior

### Desktop

- Center the form in a readable column; target a maximum width around 680px for form content.
- Maintain the spacious single-column composition.
- Step progress remains visible above the active step.
- Keep primary and secondary actions visually distinct without introducing a multi-pane workspace.

### Tablet and mobile

- Collapse all content into a single vertical column.
- Keep labels above inputs and use full-width controls where appropriate.
- Ensure the progress indicator remains understandable at narrow widths; use a compact step label such as `Step 2 of 3 — Product & Price` if the full indicator would wrap awkwardly.
- Make primary actions easy to reach without obscuring fields or keyboard focus.
- Use touch targets of at least 44×44 CSS pixels where practical.
- Do not rely on hover to expose help, errors or controls.

## 12. Accessibility

- Use semantic headings, form, fieldset/legend and button elements where appropriate.
- Every field has a persistent programmatic label; placeholders are not labels.
- Associate hints and validation messages with their fields.
- Announce step changes and submission status to assistive technology.
- Move focus to the new step heading after step navigation without unexpectedly losing the user's place.
- On validation failure, focus or announce the first invalid field and provide a clear error summary where needed.
- Ensure progress is conveyed as text, not color alone.
- Maintain visible keyboard focus and full keyboard operation.
- Support screen magnification, 320 CSS-pixel reflow and reduced motion.
- Meet WCAG 2.2 AA contrast and interaction expectations.

## 13. Suggested frontend structure

Adapt names to the repository's established conventions; do not create duplicate abstractions if shared equivalents already exist.

```text
frontend/src/features/price-adjustment/
  pages/
    price-adjustment-wizard-page.tsx
  components/
    price-adjustment-wizard.tsx
    price-adjustment-progress.tsx
    purchase-information-step.tsx
    product-price-information-step.tsx
    price-adjustment-review-step.tsx
    retailer-context.tsx
    wizard-navigation.tsx
    price-adjustment-submission-state.tsx
  hooks/
    use-price-adjustment-form.ts
  schemas/
    price-adjustment-form.schema.ts
  types/
    price-adjustment-form.types.ts
  mappers/
    price-adjustment-request.mapper.ts
```

Suggested shared components should be reused where they genuinely represent the same interaction as Screen 04 (for example, progress indicator, retailer context, wizard navigation and review group). Do not force two workflows to share field components if their semantics differ.

## 14. Backend integration boundaries

The implementation agent must complete API reconnaissance before finalizing fields or request mappings.

For every relevant Pricemend operation, record:

- Exact HTTP method and path or exact MCP tool name.
- Authentication requirements and required headers.
- Request schema, required/optional fields, accepted types, formats and enumerations.
- Response schema and documented meaning of each outcome/status.
- Error schema and relevant HTTP status behavior.
- Rate limits, timeouts, retry/idempotency behavior and applicable caching/retention terms.
- At least one redacted real response example, where available.

The backend must expose a stable PolicyPilot domain response to the frontend and isolate provider-specific details in its Pricemend adapter. Do not invent likely endpoint names or payload fields based on this screen design. If no supported price-adjustment assessment operation exists, report the gap and propose an explicit, clearly labelled alternative rather than pretending the integration exists.

## 15. Analytics and observability

V1 does not require third-party analytics. If local development instrumentation is added, collect only non-sensitive workflow events such as step transitions, client validation failures and request outcome categories. Do not log raw purchase details, product names, prices, URLs containing personal data, API tokens or full provider payloads.

Backend logs should include a request correlation ID and sanitized error category. Never return stack traces or provider credentials to the browser.

## 16. Loading, empty and failure states

| State | Expected behavior |
|---|---|
| Initial entry without retailer | Start Step 1 with retailer selection available. |
| Entry with selected retailer | Preselect exact retailer identity and show its display name. |
| Retailer search loading | Show restrained loading feedback and prevent duplicate search submissions. |
| No retailer matches | Explain that no matching retailer was found and allow query correction. |
| Ambiguous retailer matches | Show distinguishing data returned by the provider and require explicit selection. |
| Step validation failure | Keep the user on the current step, identify invalid fields and preserve valid values. |
| Step navigation | Preserve form state and announce the new step. |
| Review state | Show all submitted values and edit actions. |
| Assessment processing | Prevent duplicate submissions and announce processing. |
| No opportunity identified | Hand off to Screen 07's grounded negative/no-opportunity state; do not call it a technical error. |
| Insufficient/unknown outcome | Hand off to Screen 07's unknown or insufficient-information state. |
| Provider unavailable or timeout | Present a recoverable technical error; do not imply the consumer is ineligible. |
| Unexpected error | Show safe generic copy and a retry/navigation path consistent with request semantics. |

## 17. Testing strategy

### Unit tests

- Step and full-form validation based on the confirmed schema.
- Optional and conditional fields.
- Decimal-safe monetary value parsing/normalization.
- Retailer change clears/revalidates dependent values.
- Request mapper includes only supported fields and maps values exactly.
- Result mapper preserves unknown, missing and provider error semantics.

### Component tests

- Step 1, Step 2 and Review render correct fields and labels.
- Back/Continue preserve entered values.
- Review edit actions return to the correct step.
- Invalid data blocks continuation/submission and displays accessible errors.
- Changing retailer triggers dependency handling.
- Submission button prevents duplicate clicks.
- Processing and error states are correctly announced.

### Integration tests

- Backend request mapping against mocked Pricemend responses.
- Provider validation errors remain distinct from no-opportunity results.
- Timeouts and unavailable-provider responses do not become negative assessments.
- Successful but incomplete/unknown responses remain unknown.
- Credentials never appear in frontend bundles or API responses.

### End-to-end tests

- Overview → Price Adjustment Checker → retailer selection → review → result.
- Retailer Details → Price Adjustment Checker with retailer preselected.
- Change retailer mid-flow and verify dependent values are handled safely.
- Complete all steps, edit an earlier step, and confirm values persist.
- Submit once and verify duplicate request prevention.
- Exercise no match, ambiguous retailer, validation error, provider timeout and unknown-result states.
- Verify responsive behavior and keyboard-only operation.

## 18. Acceptance criteria

The screen is complete when:

1. It follows the locked Guided Multi-step Wizard composition with exactly three form steps.
2. It can start with or without a retailer context.
3. A retailer passed from Screen 03 is identified by its exact provider ID.
4. No unsupported or speculative input field, enum, policy rule or API assumption is implemented.
5. Step navigation preserves valid user input.
6. Review accurately reflects the information that will be submitted.
7. The primary action clearly communicates that it performs an informational check, not a retailer claim.
8. Duplicate submissions are prevented and retry behavior follows verified request semantics.
9. Technical failures, unknown outcomes, insufficient information and a negative assessment remain distinct.
10. The result is handed to Screen 07 through a normalized domain model.
11. API credentials remain server-side and sensitive values are not written to routine logs or browser persistence.
12. Responsive, keyboard and assistive-technology behavior meets the project's accessibility requirements.
13. Automated tests cover validation, transitions, mapping, error handling and the main user journeys.
14. The screen uses the globally locked PolicyPilot visual design system.

## 19. Open dependencies — must be resolved before implementation is considered complete

- Confirm whether Pricemend exposes a price-adjustment assessment operation.
- Confirm whether the consumer supplies purchase price, current price, product identity, purchase date or any other details.
- Confirm retailer-specific/category-specific policy inputs and any supported price-adjustment windows or exceptions.
- Confirm supported currencies, formats and enumerations.
- Confirm result semantics, confidence/provenance fields, missing-data behavior and provider error contract.
- Confirm rate limits, retry/idempotency and applicable provider data-retention terms.

Until these are verified, the candidate fields in this document remain design possibilities, not implementation requirements.

---

## Implementation-agent instruction

Treat this document as the locked UX composition and interaction contract, not as a substitute for API documentation. First inspect the existing repository and all project instructions. Then perform provider API reconnaissance using the current official Pricemend documentation and actual responses available to the project. Update the API integration document with verified facts before implementing request fields or mappings. Do not invent endpoints, request fields, enums, response values, source evidence or assessment logic. Where the provider does not support a capability, stop and report the limitation rather than simulating a real assessment. Implement tests alongside the feature and report completed work, test results, unresolved dependencies and any deviations from this specification.

---

## Addendum — verified request contract (2026-12-27)

`POST /v1/price-check` accepts only `retailer_id`, `price_paid`, `purchase_date`, `current_price` or `product_url`, `channel` (`online` / `in_store`) and `member`. It has no product name, category, condition or currency input.

- Step 2 therefore collects the price paid (if not taken in Step 1) and the current price. Do not add product-name or category fields, and do not describe the assessment as product-matched.
- Currency comes from the retailer record.
- `product_url` pricing works only where the record has `price_checkable: true`; V1 asks for `current_price`.
