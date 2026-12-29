# Screen 07 — Price Adjustment Results

**Project:** PolicyPilot  
**Screen ID:** 07  
**Status:** Design locked; implementation specification  
**Selected composition:** Option A — Clear Outcome with Supporting Evidence  
**Primary route:** `/price-adjustment/results` (implementation may use an assessment-specific route or transient route state if required by the approved routing architecture)  
**Related screen:** Screen 06 — Price Adjustment Checker  
**Related screens:** Screen 03 — Retailer Details & Policy Evidence; Screen 08 — My Activity  
**Dependency:** Verified Pricemend API contract, live response examples and normalized backend assessment model

---

## 1. Purpose

The Price Adjustment Results screen explains the outcome of a consumer's price-adjustment assessment. It must answer three questions in a clear order:

1. What did the assessment establish?
2. Why was that outcome returned, and what policy evidence supports it?
3. What can the consumer reasonably do next?

The result must be understandable without requiring the consumer to interpret provider terminology or technical response fields. At the same time, it must preserve the distinctions between an identified opportunity, no identified opportunity, incomplete information, an inconclusive assessment and a failed request.

PolicyPilot provides information and an assessment based on available provider data. It does not submit a price-adjustment claim, contact a retailer, guarantee a refund, or guarantee that a retailer will honor a policy.

## 2. Locked design direction

### Clear Outcome with Supporting Evidence

The page begins with one prominent, plain-language outcome. A concise explanation follows immediately. Policy context, conditions and supporting evidence appear next, close to the claims they support. Practical next steps appear after the consumer understands the result.

The intended information order is:

1. Assessment context and retailer identity.
2. Prominent outcome and concise explanation.
3. Relevant price comparison, only when the provider supplies sufficient comparable price data.
4. Policy conditions, limitations and applicability.
5. Evidence and source information adjacent to the related finding.
6. Supported next steps.
7. Assessment details and route back to other PolicyPilot tasks.

This is a focused, vertically flowing result page—not a dashboard, multi-column analytics report, decorative savings calculator, or generic success screen.

### Design-system alignment

Use the globally locked PolicyPilot design system:

- **Brand direction:** Warm Contemporary Finance.
- **Typography:** Bricolage Grotesque for page and outcome headings; DM Sans for body, controls and ordinary values; IBM Plex Mono for compact technical identifiers and metadata only. Major monetary values use DM Sans with tabular numerals.
- **Palette:** Mineral Sage. Main sage `#456B5C`; deep mineral `#26352F`; eucalyptus `#91A897`; canvas `#EEF1E8`; soft chalk `#FBFCF7`; border `#D8DED3`; pale eucalyptus `#E2E9DF`; secondary text `#5A695F`. Use approved semantic tokens for success, warning, danger and information.
- **Surfaces:** Softly Elevated Surfaces. Use a restrained elevated result surface for the primary outcome, then grouped policy/evidence sections. Avoid nested cards and excessive containers.
- **Layout:** Spacious Consumer Workspace. Centered single-column result content with readable line lengths and no persistent sidebar.
- **Information presentation:** Evidence-first Presentation. Keep evidence, freshness, provenance, confidence and applicability distinct. Do not invent confidence percentages, source metadata or verification statuses.
- **Motion:** Soft & Organic; respect reduced-motion preferences.
- **Responsive behavior:** Device-aware Interaction Experience; support keyboard, touch, mouse and hybrid inputs.

Do not use celebratory confetti, fake savings counters, generic blue SaaS styling, invented retailer logos, fabricated ratings, or ungrounded visual indicators.

## 3. Entry, navigation and result context

### Entry from Screen 06

The normal entry point is a completed submission from Screen 06 — Price Adjustment Checker. The result must be associated with the exact submitted assessment response. Do not reconstruct the result by re-running a request when the page loads.

The result context should include only the data necessary to explain the returned assessment. At minimum, the client should receive a normalized result object from the backend and the consumer-readable context required to identify the retailer and relevant submitted facts.

### Route and refresh behavior

The implementation may use an assessment-specific route, transient route state, or another approach approved in the architecture document. The route choice must not expose API credentials or sensitive raw provider payloads.

- Do not put purchase details, raw provider responses, credentials or personal data into query-string parameters.
- If the result is held only in memory, a direct refresh or a newly opened result URL may not be recoverable. Provide a clear recovery path back to the checker rather than showing fabricated or stale result data.
- If a later implementation adds server-side result retrieval, define authorization, retention and expiry before enabling it. V1 has no user authentication or database by default.
- Browser Back should behave predictably and should not silently submit the assessment again.

### Navigation actions

- Provide a contextual action to return to the Price Adjustment Checker or start a new check.
- Preserve the global compact header and My Activity access.
- Provide a relevant link to retailer details when the consumer needs broader policy context and a valid retailer ID is available.
- Avoid offering “submit claim”, “request refund” or retailer-contact actions unless a separately verified product capability is introduced. V1 does not perform those actions.

## 4. Page structure

The page follows this vertical order:

1. Global compact header.
2. Contextual navigation/back action.
3. Retailer and assessment context.
4. Primary result/outcome surface.
5. Price comparison, only when sufficiently supported.
6. Policy explanation and applicable conditions.
7. Evidence/source information adjacent to relevant findings.
8. Supported next steps.
9. Assessment limitations or data freshness note, where applicable.
10. Footer.

### Page introduction and context

Use the retailer's returned display name and only those context fields that help the consumer understand which assessment is being shown. Candidate context may include purchase date, product name and assessment date/time, but each field must be available and appropriate to disclose.

Suggested eyebrow: `PRICE ADJUSTMENT ASSESSMENT`.

Avoid a second oversized marketing headline. The outcome itself should be the primary heading.

## 5. Primary outcome presentation

### Outcome hierarchy

The normalized backend model must expose a documented semantic outcome. The frontend maps that outcome to one of the following consumer-facing states only when the mapping is justified by the provider contract:

| Semantic state | Suggested consumer-facing heading | Required behavior |
|---|---|---|
| Opportunity identified | `A potential price-adjustment opportunity was identified.` | Explain the specific returned basis and any conditions. Do not say the retailer will refund or approve it. |
| No opportunity identified | `No price-adjustment opportunity was identified.` | Explain the returned reason or applicable policy rule when supplied. Do not imply that every possible retailer exception has been checked unless confirmed. |
| Insufficient information | `More information is needed.` | Identify only the missing or invalid information the provider or validated workflow actually reported. Offer a way to correct it when supported. |
| Inconclusive / unknown | `We couldn't determine the outcome.` | Explain that the available information did not support a definitive result. Do not present this as a negative decision. |
| Assessment unavailable | `The assessment is temporarily unavailable.` | Explain that the request could not be completed. Keep this separate from policy eligibility. |

The exact enum values and mapping rules are API-contract dependencies. These rows define the UX semantics, not provider response values.

### Outcome visual treatment

- Use a prominent but restrained result surface with a clear textual heading and short explanation.
- Use semantic color as a supporting cue, never as the only way to understand the result.
- A potential opportunity may use the approved success/informational treatment only when the returned outcome supports that meaning. Do not make it look like a guaranteed payout.
- No identified opportunity must not be styled as a punitive failure. Use a calm neutral/informational presentation where appropriate.
- Unknown and insufficient-information results must be visibly distinct from both positive and negative outcomes.
- A provider/network failure uses an error treatment and must be visually and semantically separate from a valid assessment result.
- Never display a percentage confidence score, success probability, guarantee badge or estimated refund amount unless the provider returns a documented value with clear semantics and the product requirements approve its presentation.

### Outcome explanation

Immediately below the heading, provide a short human-readable summary grounded in the normalized response. The explanation must not be generated from assumptions or from a simplistic comparison of entered prices.

If the provider supplies a reason code or technical description, translate it through an explicit, tested mapping. Do not expose raw provider jargon or silently discard material limitations. When no explanation is supplied, use a neutral statement such as `The available policy information did not provide a more specific explanation.` only if that wording accurately describes the response.

## 6. Price comparison presentation

A price comparison can help explain why an opportunity may exist, but it is conditional—not a mandatory visual element.

Render a comparison only when the response contains values that are comparable and have known meaning, currency and context. For example, a purchase price and a current/observed price may be shown side by side only when both are available and refer to the same product/variant and relevant retailer context according to the provider's semantics.

Rules:

- Clearly label each value, such as `Price paid` and `Observed price`, based on the actual source semantics.
- Display currency using provider/retailer data or a verified contract rule. Never infer currency solely from the user's locale.
- Display observation or source dates only when provided.
- A difference or possible saving may be calculated only if the values are documented as comparable and the product requirements explicitly permit the calculation. Use decimal-safe money handling in the backend/domain layer.
- Do not calculate a refund amount unless the provider explicitly returns a refund/adjustment amount or the approved product logic defines an accurate calculation.
- Never treat a missing price as zero.
- Do not display a comparison when one value is missing, currencies differ without a documented conversion, product matching is uncertain, or comparison semantics are unclear.
- If the API returns an amount as a possible adjustment, label it according to the exact meaning documented by the provider; do not rename a price difference as a guaranteed refund.

When comparison data is not available, omit the comparison section cleanly. Do not show empty placeholders or invented sample values in production UI.

## 7. Policy explanation and applicability

### Relevant policy facts

Show only policy facts returned by the provider or otherwise obtained through a verified, approved source. Each fact should remain associated with the conditions and scope that determine its applicability.

A policy explanation may include, when supplied:

- The relevant price-adjustment rule.
- The period or deadline during which the rule applies.
- Product, category, channel or membership restrictions.
- Exclusions and exceptions.
- Geographic or retailer-location limitations.
- Other conditions that materially qualify the finding.

These are potential data categories, not guaranteed API fields.

### Applicability rules

- Keep category-specific rules attached to their category; do not replace them with a general rule unless the provider documents precedence.
- Do not infer that an unreturned exception does not exist.
- Do not describe a policy as current, verified or guaranteed unless the source metadata supports that exact claim.
- Keep policy applicability separate from provider confidence and source freshness.
- If relevant conditions conflict, surface the conflict and avoid a definitive conclusion unless the provider explicitly resolves it.
- If the policy evidence is unavailable but an assessment result exists, explain that limitation near the result.

## 8. Evidence and source presentation

Evidence is part of the result—not a distant bibliography. Place source information directly below or beside the policy fact it supports, using a restrained disclosure pattern.

### Evidence fields

Render only fields present in the normalized response and supported by the source contract. Potential fields include:

- Source type or source name.
- Source URL.
- Source excerpt or supporting text.
- Provider verification status.
- Source-check timestamp.
- Data retrieval timestamp.
- Provider confidence classification.
- Archive/current designation.

These concepts are distinct:

- **Provenance:** where the information came from.
- **Verification status:** what the provider says about its verification process/status.
- **Confidence:** the provider's stated confidence classification, if supplied.
- **Freshness:** when the source was last checked or updated, if supplied.
- **Retrieval time:** when PolicyPilot fetched the provider response.
- **Applicability:** whether the rule applies to the selected retailer, product, channel, date, region or other relevant context.

Do not relabel retrieval time as source-check time. Do not invent source URLs, excerpts, timestamps, confidence levels or verification badges. Do not translate a successful HTTP response into “verified policy”.

### Evidence interaction

- Keep the most relevant evidence summary visible by default.
- Longer excerpts and secondary metadata may be disclosed through an accessible expand/collapse control.
- External source links must open safely and use the exact provider-returned URL after backend validation/sanitization appropriate to the application's link policy.
- Links must have descriptive labels, not generic “click here”.
- If no evidence was supplied, communicate that evidence details were not provided rather than rendering an empty evidence card.

## 9. Supported next steps

Actions must be based on the outcome and actual available product capability.

Potential actions:

- **Review retailer policy** — link to Screen 03 when a valid retailer ID is available.
- **Check another purchase** — return to Screen 06 with a fresh form state; do not reuse the previous purchase details without a deliberate user decision.
- **Explore another task** — return to the Overview or a relevant tool.
- **Review this activity** — link to My Activity only if the V1 local activity entry was successfully recorded and can be displayed.
- **Correct information and try again** — available for a correctable insufficient-information response, provided the provider contract supports another attempt.

Do not invent retailer instructions, claim procedures, phone numbers, links, support contact details or guaranteed deadlines. If the provider supplies a concrete action/URL, present it only after validating the semantics and link destination.

Avoid presenting all potential actions simultaneously. Prioritize one clear primary action and a small number of relevant secondary actions.

## 10. Assessment details and limitations

A restrained “Assessment details” or “About this result” disclosure may show useful context such as assessment date/time, supplied retailer/product context, provider/source information and relevant limitations.

Do not expose:

- API tokens or credentials.
- Raw stack traces.
- Internal service URLs or request headers.
- Raw response dumps.
- Internal-only provider IDs unless the developer experience explicitly calls for them.

If the assessment is based on incomplete or dated evidence, describe the known limitation using the actual response metadata. Avoid generic disclaimers that imply a limitation not present in the data.

Suggested general note, where appropriate:

`This result reflects the information available to PolicyPilot for this assessment. Retailer policies and decisions may vary, and the retailer makes the final determination.`

Use the note only if it accurately characterizes the service and does not conflict with provider terms or a more precise statement.

## 11. Loading, missing data and error states

### Initial transition

The screen normally receives a completed result from Screen 06. If data transfer or navigation state is briefly resolving, show a short, accessible loading state. Do not issue a new assessment merely because the result page mounted.

### Missing result context

If the consumer opens or refreshes a result route without recoverable result data:

- Explain that this assessment result is no longer available in the current session.
- Offer a clear action to start a new check.
- Do not show sample/mock results in a production build.
- Do not infer an outcome from the URL or local display name.

### Error state

If the assessment request failed in Screen 06, show a clearly identified service/request error state rather than a result card suggesting no opportunity. When the failure is represented on this page, identify that the assessment could not be completed and offer a safe recovery action.

### Partial response

If an outcome exists but some optional evidence or price details are absent, render the supported outcome and omit unsupported sections. If a required field for interpreting the outcome is absent, use an inconclusive/unknown state rather than displaying a falsely definitive conclusion.

### Conflicting information

If the response contains conflicting or contradictory policy/evidence data, make the conflict explicit and avoid presenting a definitive outcome unless the normalized contract defines a supported resolution. Do not arbitrarily choose the most favorable or most restrictive rule.

## 12. State and frontend data contract

The frontend must consume an application-owned normalized domain model rather than raw Pricemend JSON. The backend adapter owns provider-specific mapping and preserves source meaning.

Conceptual result model (illustrative only; not a provider schema):

```ts
type PriceAdjustmentOutcome =
  | "opportunity_identified"
  | "no_opportunity_identified"
  | "insufficient_information"
  | "inconclusive"
  | "assessment_unavailable";

interface PriceAdjustmentResultViewModel {
  assessmentId?: string;
  outcome: PriceAdjustmentOutcome;
  summary?: string;
  reason?: string;
  retailer: {
    id: string;
    name: string;
    domain?: string;
    region?: string;
  };
  purchaseContext?: {
    purchaseDate?: string;
    purchasePrice?: { amount: string; currency: string };
  };
  observedPrice?: {
    amount: string;
    currency: string;
    observedAt?: string;
    productMatchStatus?: string;
  };
  policyFacts: PolicyFactViewModel[];
  limitations: string[];
  nextSteps: SupportedNextStepViewModel[];
  sourceCheckedAt?: string;
  retrievedAt?: string;
}
```

This is a conceptual UI boundary, not an approved final schema. Field names, optionality, enumerations and semantics must be revised after API reconnaissance. Do not implement the sample enum or fields as if Pricemend already returns them.

The model should also support an explicit request/transport error separate from `PriceAdjustmentOutcome`; a failed request is not a semantic assessment result. Use discriminated unions or an equivalent type-safe pattern to prevent contradictory combinations (for example, a provider timeout with a positive assessment outcome).

## 13. State management, activity and retention

- Keep the result available long enough for the consumer to inspect it and navigate within the current V1 session.
- Do not persist detailed purchase/product data to local storage by default.
- If My Activity stores a local assessment entry, keep only the minimum approved summary/context and apply the project's local data-retention policy. Do not store raw provider responses or evidence payloads without a documented requirement.
- The activity summary must not imply that an old result is still current. Preserve assessment time and distinguish it from source freshness.
- A reload or new browser session may make transient result details unavailable in V1; show an honest recovery state.
- No account or cross-device synchronization is implied.

## 14. Responsive behavior

### Desktop

- Use a centered single-column content width suitable for reading; the main reading column should generally remain within the globally defined 720–920px reading/standard widths.
- The primary outcome surface may be slightly wider than evidence excerpts, but do not create a persistent side panel.
- Keep result heading, explanation, policy facts and evidence in a logical vertical relationship.

### Tablet and mobile

- Collapse everything into one vertical column.
- Keep the outcome heading and explanation near the top, with no horizontal price comparison that requires side-scrolling.
- If two price values are shown, stack or use a compact equal-weight layout that remains readable at 320 CSS pixels.
- Keep source URLs readable and safely breakable; use descriptive link text.
- Place evidence directly after its associated fact; do not move it into a distant accordion or desktop-only column.
- Keep primary action reachable without obscuring content or focus.
- Use touch targets of at least 44×44 CSS pixels where practical.

## 15. Accessibility

- Use a semantic page heading and a clearly named result/outcome region.
- Ensure the outcome is conveyed in text and is never communicated by color or icon alone.
- Use meaningful status text for positive, negative, unknown and unavailable states.
- Announce asynchronous transitions through an appropriate live region without repeatedly announcing the entire page.
- Evidence disclosure controls must be keyboard-operable and expose expanded/collapsed state.
- External links must have meaningful accessible names and clear destination context.
- Maintain visible focus, appropriate heading hierarchy and semantic lists for policy conditions.
- Preserve WCAG 2.2 AA contrast and interaction expectations, 320 CSS-pixel reflow, reduced motion and text zoom support.

## 16. Suggested frontend structure

Adapt names to existing repository conventions. Reuse shared policy/evidence components from Screen 03 where their semantics match; do not fork near-identical evidence components for separate workflows.

```text
frontend/src/features/price-adjustment/
  pages/
    price-adjustment-results-page.tsx
  components/
    price-adjustment-result.tsx
    price-adjustment-outcome.tsx
    price-comparison.tsx
    price-adjustment-explanation.tsx
    price-adjustment-policy-facts.tsx
    price-adjustment-next-steps.tsx
    assessment-details.tsx
    assessment-unavailable-state.tsx
  models/
    price-adjustment-result-view-model.ts
  mappers/
    price-adjustment-result.mapper.ts
```

The exact folder layout may be consolidated with the existing feature structure. Shared evidence presentation should live in a shared module if it is genuinely reusable and semantically consistent.

## 17. Testing and acceptance criteria

### Outcome semantics

- [ ] Each provider-documented semantic outcome maps to the correct consumer-facing state.
- [ ] A request/network/provider error is never rendered as “no opportunity identified”.
- [ ] Unknown and insufficient-information states are visually and textually distinct from a negative assessment.
- [ ] A successful HTTP response is not automatically treated as a positive opportunity.
- [ ] No outcome is invented when the response is missing or semantically ambiguous.

### Price and policy correctness

- [ ] Price comparison appears only when the compared values are documented as comparable.
- [ ] Currency is grounded in returned/verified data; missing currency is not guessed.
- [ ] No missing amount is converted to zero.
- [ ] Any displayed difference/amount uses decimal-safe calculation and an approved semantic label.
- [ ] Policy conditions, category restrictions, exceptions and region/channel limitations remain associated with the correct facts.
- [ ] Unsupported refund amounts, deadlines, savings and guarantees are never displayed.

### Evidence integrity

- [ ] Every displayed source URL, excerpt, timestamp, confidence and verification status is present in the normalized data.
- [ ] Source-check time is not confused with retrieval time.
- [ ] Evidence is adjacent to the fact it supports.
- [ ] Missing evidence is represented honestly without empty or fabricated source cards.
- [ ] Conflicting data is not silently resolved by arbitrary frontend precedence.

### Navigation and state

- [ ] Results are rendered from the submitted assessment response without resubmitting on mount.
- [ ] Refresh/direct-entry behavior follows the documented V1 limitation and offers a recovery path.
- [ ] Starting another check does not silently reuse old purchase details.
- [ ] My Activity integration, if enabled, stores only approved minimal data and accurately timestamps the assessment.
- [ ] No raw provider response or credentials are exposed to the browser UI.

### Experience and accessibility

- [ ] Desktop, tablet and mobile layouts preserve the outcome → explanation → evidence reading order.
- [ ] The page works at 320 CSS pixels without horizontal page scrolling.
- [ ] Keyboard focus, evidence disclosure, status announcements and link names are accessible.
- [ ] Contrast and focus indicators meet the project's WCAG 2.2 AA target.
- [ ] Reduced-motion preferences are respected.
- [ ] Loading, missing-result, partial-data and provider-error states are covered by tests.

### Suggested automated tests

- Unit tests for outcome mapping and response normalization.
- Unit tests for optional price comparison visibility and decimal-safe display formatting.
- Component tests for each outcome state, absent evidence, conflicting data and long excerpts.
- Integration tests for navigation from Screen 06 into results and the safe recovery flow.
- Playwright coverage for desktop and mobile viewports, keyboard interaction and no-result/error handling.
- Accessibility checks using axe-core, supplemented by manual keyboard and screen-reader review.

## 18. API and implementation dependencies

Before implementation is considered complete, API reconnaissance must verify:

1. The real price-adjustment assessment operation, request contract and response contract.
2. Exact semantic outcome values and the meaning of each value.
3. Whether the provider returns a reason/explanation, relevant policy facts, conditions or next-step instructions.
4. Whether purchase and observed prices are returned, and whether the provider defines them as comparable.
5. Currency semantics, date formats and product matching information.
6. Evidence/provenance fields, confidence semantics, source verification status and source freshness semantics.
7. Error response behavior, timeout behavior and safe retry/idempotency semantics.
8. Any restrictions on retention, caching, displaying excerpts or linking to source records.

Do not infer these details from endpoint names, marketing copy, a successful HTTP status or examples that are not part of the current verified contract. Until verified, use typed placeholders and mock fixtures clearly marked as illustrative in development only.

## 19. Implementation notes for the coding agent

- Read the project-level `AGENTS.md`, `CLAUDE.md`, product specification, design system, architecture and API integration documents before implementing this screen.
- Implement against the backend's normalized result contract, not directly against raw Pricemend response fields.
- Reuse the retailer, policy-fact and evidence components established by earlier screens where appropriate.
- Do not create a second visual design system or introduce a new navigation pattern.
- Do not invent provider capabilities, outcome enums, source metadata, retailer instructions or savings calculations.
- Add tests alongside outcome mapping and UI states.
- Keep API credentials and provider-specific error details on the server.
- Report any API contract gaps as explicit blockers instead of quietly substituting guessed fields.

---

## Addendum — verified provider behaviour (2026-12-27)

- Verdict mapping is the table in `API_INTEGRATION.md` section 8.
- `price_unknown` returns `dropped: false`; do not render that as "no price drop".
- `return_and_rebuy` returns an `amount` the shopper is not owed by the retailer; label it as the price difference.
- Comparison data: `price_paid`, `current_price`, `difference`, `currency`. `price_read.from` says where the current price came from (`caller` = entered by the user; label it so).
