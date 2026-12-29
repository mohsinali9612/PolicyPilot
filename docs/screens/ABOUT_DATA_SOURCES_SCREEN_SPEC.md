# Screen 09 — About & Data Sources

**Status:** Design locked  
**Selected composition:** Option B — Data Sources Directory  
**Product:** PolicyPilot  
**Route:** `/about`  
**Primary purpose:** Explain where PolicyPilot's information comes from, how source evidence is represented, what an assessment does and does not establish, and how the demo handles consumer data.

---

## 1. Design decision

The screen uses a **Data Sources Directory** composition. It is a transparency-oriented reference page, not a marketing landing page, legal-document dump, or fabricated catalog of retailer coverage.

The page should help a consumer answer four questions:

1. Who supplies the underlying retailer-policy information?
2. What original source evidence is available for a particular policy fact?
3. What do source status, freshness, confidence, and applicability mean?
4. What does PolicyPilot store, and what should a consumer not assume from an assessment?

### Design-system alignment

Use the locked PolicyPilot design system:

- Warm Contemporary Finance identity.
- Bricolage Grotesque for display headings, DM Sans for body and interface text, IBM Plex Mono for compact technical metadata.
- Mineral Sage palette, with warm neutral surfaces and semantic status colors used only where meaningful.
- Spacious Consumer Workspace layout: centered content, no persistent sidebar, restrained header, generous vertical rhythm.
- Softly Elevated Surfaces: restrained grouping, soft borders and shadows, no card-per-paragraph treatment.
- Evidence-first presentation: show provenance beside the relevant claim and distinguish source facts from PolicyPilot explanations.
- Soft & Organic motion, respecting reduced-motion preferences.
- Device-aware responsive interaction and WCAG 2.2 AA accessibility requirements.

Do not introduce a new visual language for this informational screen.

---

## 2. Information architecture

The page is one vertically flowing directory with these sections, in this order:

1. Page introduction.
2. Primary data provider.
3. Underlying policy sources and evidence.
4. How to interpret evidence and assessment information.
5. Data handling and privacy in this demo.
6. Limitations and independence statement.
7. Footer navigation.

Use a centered reading layout. The main content should generally target a readable width of approximately 760–920px. Individual source records may use a wider content row where useful, but avoid dense multi-column dashboards.

### 2.1 Page introduction

**Eyebrow:** `ABOUT & DATA SOURCES`  
**Headline:** `Know where the information comes from.`  
**Supporting copy:** `PolicyPilot helps you explore retailer policies and understand assessment results using information made available by its data provider. This page explains the sources, evidence and limitations behind that experience.`

The copy must remain factual. Do not claim comprehensive retailer coverage, independent verification, guaranteed accuracy, or real-time updates.

### 2.2 Primary data provider

Present Pricemend as the underlying data provider for the demonstration, subject to final verification against the live service documentation and the actual integration used by the application.

The provider section should include:

- Provider name: `Pricemend`.
- A concise description of its role in PolicyPilot: it supplies the retailer-policy information accessed by the demo through its documented integration.
- A link to the provider's official website and documentation only after those URLs have been verified during API reconnaissance.
- A concise explanation that PolicyPilot is the consumer-facing demonstration built on top of that integration; it is not the data provider itself.
- No unsupported partner, certification, endorsement, or commercial-relationship language.

Suggested descriptive copy, to be finalized against verified documentation:

> PolicyPilot uses retailer-policy information made available through Pricemend's API. Pricemend is the underlying data provider; PolicyPilot organizes the returned information into consumer-focused policy exploration and assessment experiences.

Do not present a provider status badge such as “verified partner”, “official partner”, or “trusted provider”.

### 2.3 Underlying policy sources and evidence

Explain that a policy fact may be accompanied by source material supplied by the provider. The underlying source is distinct from the API provider.

Examples of possible evidence metadata include:

- Source type or source label.
- Source URL.
- Excerpt or supporting text.
- Provider-supplied verification or confidence status.
- Source-checked timestamp.
- Category, applicability, or conditions associated with the fact.

These are **conditional fields**, not guaranteed properties of every response. Render each only when the actual provider response supplies it and the normalized backend model confirms its meaning.

This section should explain the evidence pattern with a compact illustrative anatomy:

- **Policy fact:** the specific retailer rule or condition being described.
- **Source:** where the provider says the fact originated, when supplied.
- **Supporting text:** a relevant excerpt, when supplied.
- **Status and timing:** provider-supplied status and source-check time, when supplied.
- **Applicability:** retailer, product category, channel, or other scope, when supplied.

If the app has no live evidence records available on this page, use a clearly labelled explanatory example or a concise “Evidence appears alongside supported policy details” explanation. Never invent a retailer, quote, source URL, checked date, confidence score, or verification label to make the directory look populated.

Do not create a live source directory endpoint or make additional provider requests solely for this page unless API reconnaissance confirms that a supported endpoint exists and its use is appropriate.

### 2.4 How to interpret evidence

Explain the following distinctions in plain language. The exact label and definition for provider-controlled statuses must be checked against the live API documentation before being displayed.

| Concept | Consumer-facing explanation | Important distinction |
|---|---|---|
| Source provenance | Where a policy statement came from, when the provider identifies it. | Provenance does not itself prove that the statement is current or applicable. |
| Verification status | A status reported by the provider about its source or record, when available. | Do not rename a provider status or strengthen its meaning. |
| Freshness | When the underlying source was last checked, if the provider supplies that timestamp. | This is not the same as when PolicyPilot retrieved the API response. |
| Confidence | A provider-supplied confidence indication, if one exists and its semantics are documented. | Do not invent percentages or convert qualitative labels into scores. |
| Applicability | The retailer, product category, sales channel, or conditions to which a rule applies, when supplied. | A general rule must not silently override a more specific category rule. |
| Assessment outcome | The result returned or derived according to the documented assessment contract. | A successful HTTP request is not proof of eligibility or policy certainty. |

Show a visible note that absence of evidence is not evidence that a retailer has no policy. The application must distinguish “not provided”, “not published”, “not checked”, “unknown”, “conflicting”, and “request failed” wherever the underlying model can establish those states. Do not collapse them into a generic “unverified” status.

### 2.5 Data handling and privacy in this demo

Explain the actual V1 behavior clearly:

- PolicyPilot does not require a consumer account in V1.
- My Activity is stored locally in the browser, where implemented and supported by the browser.
- Local activity is not synchronized across devices or browsers.
- Clearing activity removes the locally stored activity maintained by PolicyPilot; it does not delete records held by Pricemend or retailers.
- The frontend must never receive or store the Pricemend API secret.
- Provider API calls are made through the PolicyPilot backend, which holds the secret in server-side configuration.
- Do not claim that no personal data is transmitted. Explain exactly which fields a user submits to a workflow and that the backend sends the necessary request data to the provider, once this is confirmed by the integration contract.
- Do not claim that no request logs are retained until hosting and backend logging behavior has been verified.

The exact provider retention, cache, and usage conditions must be reviewed against current Pricemend terms before implementation and before final demo handoff. This page must not make a retention-period promise based on an earlier or assumed trial policy.

### 2.6 Limitations and independence

Include clear, plain-language limitations:

- Retailer policies can change. Information may not reflect a later policy change.
- A source excerpt or provider status is shown only when supplied and is not an independent audit by PolicyPilot.
- Retailers may apply additional conditions to an individual purchase.
- An assessment is informational and does not guarantee a refund, return, price adjustment, or retailer approval.
- Missing or inconclusive information should be presented as such, not converted into a positive or negative conclusion.

**Independence statement:**

> PolicyPilot is an independently developed demonstration project. It is not affiliated with, endorsed by, or an official product of Pricemend or any retailer.

Use the attribution statement consistently on the home page and in the footer. Do not imply a formal partnership.

---

## 3. Layout and visual behavior

### Desktop

- Reuse the global compact header: logo on the left and My Activity access on the right.
- Provide a contextual back-to-home action where it matches the application's navigation convention.
- Center the page introduction and reading content.
- Use a clear vertical section hierarchy, section titles, concise explanatory paragraphs, and restrained dividers.
- The primary provider may use one softly elevated feature surface. Other sections should rely mainly on typography, spacing, dividers, and compact evidence examples.
- Place external documentation links adjacent to the provider they describe.
- Avoid a persistent side navigation, bento grid, large dashboard cards, or generic trust badges.

### Tablet

- Retain the same reading order and hierarchy.
- Reduce outer gutters according to the global responsive tokens.
- Keep evidence anatomy and explanatory tables readable; allow the table to become stacked explanatory rows if necessary.

### Mobile

- Single-column layout with readable line lengths.
- Provider links wrap naturally and remain easy to tap.
- Evidence metadata stacks beneath its associated fact; never separate provenance from the claim it supports.
- Convert the concept comparison table into vertically stacked labelled entries if horizontal scrolling would be required.
- Avoid hover-dependent definitions or hidden explanations.

---

## 4. Navigation and interactions

- Route: `/about`.
- The header's logo returns to `/`.
- My Activity navigates to `/history`.
- Footer links return to the primary consumer tasks and Developer Lab.
- External provider links open the verified official destination. Use safe external-link behavior and make the destination clear to assistive technology.
- No forms, user profile, account settings, or activity mutation controls belong on this page.
- No search/filter interaction is required in V1 unless a genuine provider-backed source collection is confirmed and the product scope is deliberately expanded.

---

## 5. Content and data contract

### 5.1 Static content vs provider data

The page combines authored explanatory content with optional provider-backed metadata. Keep these sources clearly distinguished:

- **Authored explanation:** descriptions of PolicyPilot's own behavior and limitations, maintained in the application.
- **Provider identity/documentation:** official provider details and links verified during API reconnaissance.
- **Underlying source metadata:** dynamic fields supplied by the provider and normalized by the backend.

Do not write source records into frontend fixtures and then present them as live provider evidence.

### 5.2 Suggested frontend view model

The following is an internal presentation model only, not a claim about the Pricemend API schema:

```ts
 type EvidenceMetadataView = {
   sourceType?: string;
   sourceUrl?: string;
   excerpt?: string;
   providerStatus?: string;
   sourceCheckedAt?: string;
   applicability?: string[];
 };
```

Only populate fields whose definitions, value formats, and semantics have been verified. Preserve unknown provider values safely when useful, but do not display raw enums as polished consumer-facing labels without a documented mapping.

### 5.3 Unknown and missing states

- If an optional field is absent, omit it or explain that the provider did not supply it; do not fabricate a fallback value.
- If the provider explicitly reports that a source is not published, retain that distinct meaning.
- If the page cannot retrieve optional provider metadata, explain the limitation without implying the whole application is unavailable.
- Never display a placeholder URL, fake excerpt, invented checked-at timestamp, or synthetic confidence score.

---

## 6. Suggested React implementation

Suggested feature structure (adapt to the established repository conventions rather than creating duplicate abstractions):

```text
frontend/src/features/about/
  pages/
    about-data-sources-page.tsx
  components/
    provider-overview.tsx
    evidence-anatomy.tsx
    evidence-meaning-section.tsx
    data-handling-section.tsx
    limitations-section.tsx
    independence-notice.tsx
  content/
    about-content.ts
```

Implementation guidance:

- Keep authored page copy separate from layout components where practical.
- Reuse global typography, spacing, surfaces, links, and footer components.
- Reuse evidence display components or semantics already established by Retailer Details and Results screens; avoid divergent definitions.
- Do not create a separate client-side Pricemend SDK. Provider integration remains in the backend.
- External URLs should be centralized and verified rather than duplicated across components.
- Use semantic heading order and descriptive link text.

---

## 7. Accessibility requirements

- Use a single descriptive `h1`, followed by correctly nested section headings.
- Use semantic `main`, `section`, `nav`, and `footer` elements where appropriate.
- Ensure all links are keyboard reachable with visible focus indicators.
- External links must communicate that they open an external destination, including to screen-reader users where appropriate.
- Do not communicate evidence status or limitations through color alone.
- Maintain WCAG 2.2 AA contrast for text, borders, focus indicators, and interactive states.
- At 320 CSS px width and at 200% text zoom, content must reflow without loss of information or functionality.
- Respect reduced-motion preferences; this page should not require animation to understand its content.

---

## 8. Loading, error, and content states

The About page should primarily render from bundled, reviewed explanatory content and should not depend on a live provider request for its basic usefulness.

If provider-backed metadata is optionally loaded:

- **Available:** show only verified returned fields.
- **Not available:** retain the explanatory page and state that provider-specific source details are not available in this view.
- **Request error:** do not replace the entire page with an error state; show a restrained notice only in the affected section.
- **Partial response:** show available fields and explicitly avoid filling missing fields with fabricated values.

Do not add a loading skeleton to static content that does not need a network request.

---

## 9. Testing and acceptance criteria

### Functional

- `/about` loads without requiring authentication or an API request for static explanatory content.
- All internal navigation targets resolve to the correct routes.
- External provider and documentation links point to verified official URLs.
- Provider identity and independence statement are accurate and consistent across the app.
- Conditional evidence fields render only when backed by verified data.
- An absent source URL, excerpt, timestamp, status, or confidence field does not produce a fabricated placeholder.
- Optional provider metadata failure does not make the static page unusable.
- Privacy copy accurately reflects local activity storage, backend API proxying, and observed logging/retention behavior.

### Content integrity

- No unsupported coverage counts, retailer claims, certifications, partnership claims, or freshness guarantees.
- Provider verification vocabulary is not reinterpreted without documentation.
- Source freshness is distinct from API retrieval time.
- Provider status and PolicyPilot assessment outcome remain separate concepts.
- Price-adjustment and return eligibility assessments are explicitly not guarantees of retailer approval.
- Any stated retention or caching limits match the current provider terms and deployed backend behavior.

### Responsive and accessibility

- Test desktop, tablet, and mobile widths, including 320 CSS px.
- Verify no horizontal overflow in the evidence explanation/table.
- Verify keyboard-only navigation, visible focus, accessible link names, heading structure, and screen-reader reading order.
- Run axe-core and Lighthouse accessibility checks; manually inspect contrast and zoom/reflow behavior.

---

## 10. Dependencies and implementation blockers

Before the final copy and any dynamic provider evidence are implemented, the project must complete API/provider reconnaissance and verify:

1. The current official Pricemend provider and documentation URLs.
2. The exact source metadata fields and their definitions, if supplied by the API.
3. The provider's status/confidence vocabulary and semantics, if any.
4. The timestamp meaning and timezone/format for any source-checked field.
5. Current API usage, caching, retention, and attribution terms.
6. Actual backend request logging and data-retention behavior in the chosen deployment.

Until verified, keep the screen copy general and mark provider-specific claims as implementation dependencies. The page must not block the rest of the demo solely because optional evidence metadata is unavailable.

---

## 11. Definition of done

Screen 09 is complete when:

- The Data Sources Directory composition is implemented in the locked PolicyPilot visual system.
- Provider identity, official links, and attribution have been verified.
- Evidence semantics match the provider's documented contract and remain consistent with Retailer Details and assessment result screens.
- Privacy and retention statements accurately describe the built application and current provider terms.
- Unknown, unavailable, missing, and failed information are not conflated.
- Responsive and accessibility acceptance checks pass.
- No fabricated evidence, URLs, statuses, source timestamps, confidence values, or partnership claims appear in the UI.
