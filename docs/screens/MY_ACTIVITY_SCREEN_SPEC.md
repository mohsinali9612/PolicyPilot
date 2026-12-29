# PolicyPilot — Screen 08: My Activity

**Status:** Design locked  
**Selected composition:** Option E — Compact Activity Ledger  
**Document type:** Screen implementation specification  
**Product:** PolicyPilot (independent demonstration project)  
**Route:** `/history`  
**Version:** 1.0

---

## 1. Purpose

My Activity gives a consumer a compact, chronological record of recent interactions with PolicyPilot. It brings the three consumer workflows together in one place:

1. Retailer policy research.
2. Return eligibility assessments.
3. Price-adjustment assessments.

The selected presentation is a **compact activity ledger**: a structured table on larger screens that becomes a readable stack of activity rows on narrow screens. It should feel efficient and organized, not like an accounting application or an administrative dashboard.

### 1.1 Primary user goal

The consumer wants to quickly answer:

- What did I recently check?
- Which retailer did I check?
- What kind of check was it?
- When did I perform it?
- What outcome, if any, was returned?
- Can I review the saved summary or run the check again?

### 1.2 V1 scope and constraints

PolicyPilot V1 has no user accounts and no server-side activity history. Activity is stored locally in the current browser profile and is not synchronized across browsers or devices.

This screen is **not**:

- A purchase-management system.
- A financial ledger or spending tracker.
- A receipt repository.
- A cloud-synchronized account history.
- A source of reconstructed results after local data has been cleared or lost.

Do not add totals for savings, refunds, eligible purchases, purchase volume, or retailer coverage. Such metrics are outside the scope and could imply financial outcomes that the product has not established.

---

## 2. Locked design direction

### Option E — Compact Activity Ledger

The primary composition is a structured list with a compact table treatment on desktop.

The design retains the global PolicyPilot design system:

- Warm Contemporary Finance brand direction.
- Bricolage Grotesque for page-level display headings.
- DM Sans for body text, navigation, labels, controls, and table content.
- IBM Plex Mono only for compact technical metadata where it adds value.
- Mineral Sage palette with warm neutral surfaces.
- Softly Elevated Surfaces, restrained shadows, and rounded geometry.
- Spacious Consumer Workspace layout.
- Task-oriented navigation.
- Evidence-first information principles.
- Soft & Organic motion.
- Device-aware responsive and accessible interaction.

The ledger itself should remain visually light. Do not put every row inside a separate elevated card. Use a restrained surface for the table container, clear column alignment, and subtle row dividers.

### 2.1 Visual hierarchy

1. Page heading and short description.
2. Brief local-storage explanation.
3. Search and filter controls.
4. Activity ledger.
5. Empty, filtered-empty, loading/hydration, and storage-error states.
6. Clear-history action and concise privacy explanation.

The activity data is the primary content. Avoid decorative charts, analytics panels, oversized metrics, or a dense dashboard layout.

---

## 3. Page content and layout

### 3.1 Page header

**Eyebrow:** `YOUR ACTIVITY`  
**Headline:** `Your recent activity.`  
**Supporting copy:** `Review the retailer policies and assessments you've explored in this browser.`

A small, secondary note near the introduction or controls should explain:

`Your activity is saved only in this browser. It isn't synced across devices.`

Do not suggest that the consumer has a PolicyPilot account or that the activity is stored on a PolicyPilot server.

### 3.2 Page container

- Use the standard centered content container from the global design system.
- The table may use the 1200px wide content treatment when needed, but should not stretch edge-to-edge on wide displays.
- Keep the page title and supporting copy aligned to the table's left edge.
- Preserve the spacious vertical rhythm; do not compress the page into an admin-console layout.
- On smaller displays, switch from table to stacked rows rather than forcing horizontal scrolling for the primary activity content.

### 3.3 Activity filters

Provide compact controls above the ledger:

- Search by retailer name.
- Activity type filter: All activity, Policy research, Return checks, Price checks.
- Outcome filter only if normalized outcome categories can be mapped consistently across all supported assessment types. Otherwise omit it in V1.
- A clear-filter action appears only when a filter or search query is active.

Search is local and should not make a provider API request. It should match the retailer display name and any other safe, locally stored text fields intended for display.

Do not add a date-range picker or advanced sorting controls in V1. The default order is newest first.

### 3.4 Desktop activity table

Use a semantic HTML table with a clear header row and compact but comfortable spacing.

Recommended columns:

| Column | Content | Rules |
|---|---|---|
| Date | Localized date/time | Newest first; use a readable date format and accessible full timestamp. |
| Retailer | Retailer display name; optional region/domain only when useful and actually available | Never fabricate a logo, location, or retailer identity. |
| Activity | Policy research, Return eligibility, or Price adjustment | Use a consistent label and subtle type icon if useful. |
| Outcome | A truthful normalized outcome label, or a neutral description for non-assessment research | Do not infer an outcome from HTTP status or missing data. |
| Action | View summary or Run again | Show only actions supported by the saved record and current application capabilities. |

Column sizing should prioritize retailer and activity labels. Date and outcome columns should remain concise. The action column should not overpower the information.

Avoid using IBM Plex Mono for every table value. It is appropriate only for compact identifiers or timestamps when they are genuinely technical; consumer-facing dates and amounts use DM Sans with tabular numerals.

### 3.5 Mobile and narrow layouts

At narrow viewport widths, replace the table with stacked activity rows. Do not merely shrink the table or require horizontal scrolling to read core information.

Each row should show, in order:

1. Retailer name.
2. Activity type.
3. Outcome or neutral activity description.
4. Date/time.
5. A contextual action, if available.

Use subtle separators or lightly elevated grouping; avoid a dense card grid. Keep primary touch targets at least 44×44 CSS pixels where practical.

At intermediate widths, hide or reflow only secondary metadata. Never hide the retailer, activity type, or essential outcome context.

---

## 4. Activity types and outcome semantics

### 4.1 Supported activity types

Use exactly these consumer-facing activity categories:

- **Policy research** — the consumer viewed or explored a retailer's policy information.
- **Return check** — the consumer submitted a return eligibility assessment.
- **Price check** — the consumer submitted a price-adjustment assessment.

Do not record every navigation event, page refresh, filter interaction, or failed keystroke as an activity item.

### 4.2 Outcome categories

Only assessment activities have an assessment outcome. A policy lookup is not an eligibility assessment.

Where the provider's documented response supports the distinction, normalize assessment statuses into a small internal presentation vocabulary:

- Opportunity/eligibility identified.
- No opportunity/eligibility identified.
- Insufficient information.
- Unknown or inconclusive.
- Assessment unavailable due to a provider or network failure.

These labels are presentation concepts, not assumed provider enum values. The adapter must map only documented provider fields and semantics. Preserve the raw provider meaning in the backend domain model where needed for debugging, but do not expose raw payloads or technical codes in the consumer interface.

If the provider returns an outcome that cannot safely be mapped, show `Outcome not available` or an equivalent neutral message rather than guessing.

### 4.3 Distinguish activity from assessment outcome

For policy research, use a neutral activity descriptor such as `Policy information viewed`. Never show `Eligible`, `Not eligible`, `Price protected`, or an equivalent assessment result for a policy lookup.

A provider request failure may be recorded as an activity attempt only if doing so helps the consumer understand their history. If recorded, label it as unavailable/failed—not as a negative policy or eligibility result.

---

## 5. Activity entry details and actions

### 5.1 View summary

A `View summary` action may open a detail view only when a safe, usable summary was actually saved with the local activity entry.

The saved summary must be a deliberately normalized, minimal display snapshot—not the raw API response. It may include only fields necessary to explain the prior interaction and its outcome, subject to verified provider terms and the application's data-minimization policy.

Do not imply that the saved summary is a live or refreshed representation of the retailer's current policy. Clearly distinguish the original check time from any provider-supplied source-checked time.

If the application has not retained enough information to reproduce the prior result, do not show a misleading `View result` action. Show `Run again` instead.

### 5.2 Run again

`Run again` routes the consumer to the relevant workflow:

- Policy research → Retailer Explorer or the corresponding retailer details route, if the exact retailer ID is available.
- Return check → Eligibility Checker, with retailer context preselected only when the exact retailer ID and current retailer identity are safely available.
- Price check → Price Adjustment Checker, under the same retailer-context rule.

If the stored retailer identifier is missing, stale, or no longer resolvable, route to the relevant workflow without preselecting a retailer and explain that the consumer must select one again.

Never prefill old purchase information into a new assessment unless that behavior is explicitly designed, the consumer can review it, and the provider contract supports the fields. V1 should default to starting a fresh assessment without copying purchase details.

### 5.3 Clear activity

Provide a clearly labelled `Clear activity` action in a secondary position, away from each row's primary actions.

- Ask for confirmation before clearing all locally stored activity.
- Explain that clearing removes this browser's saved PolicyPilot activity only.
- Do not imply that the action deletes information from Pricemend or a retailer.
- On confirmation, clear the activity store and update the visible list immediately.
- If clearing fails, preserve the visible records and explain the failure; do not claim they were deleted.

Do not introduce per-row deletion in V1 unless it can be implemented consistently and accessibly without cluttering the ledger.

---

## 6. Empty, filtered, loading, and error states

### 6.1 First-use empty state

When there are no saved activity entries, show a calm empty state:

**Heading:** `Your activity will appear here.`  
**Body:** `When you explore a retailer policy or run an assessment, you'll find a record of it here in this browser.`

Provide links to the three core tasks:

- Explore retailer policies.
- Check return eligibility.
- Check a price adjustment.

Do not show fake example rows, placeholder history, fabricated dates, or sample outcomes in the live empty state.

### 6.2 Filtered-empty state

When records exist but the current search/filter matches none:

- Explain that no activity matches the current filters.
- Provide a `Clear filters` action.
- Do not display the first-use empty-state marketing copy.

### 6.3 Local data hydration

On initial page load, the activity store may need to hydrate from browser storage.

- Avoid briefly displaying the empty state before saved data has been loaded.
- Use a restrained loading placeholder or a minimal loading status.
- Keep the loading state short and non-distracting.
- Announce meaningful status changes accessibly.

### 6.4 Storage unavailable or corrupted

If browser storage is blocked, unavailable, full, or contains invalid data:

- Do not crash the page.
- Validate and version stored records before use.
- Discard or quarantine malformed entries safely; never render arbitrary stored content as trusted markup.
- Explain that local history cannot currently be read or saved.
- The rest of PolicyPilot must remain usable.
- Do not claim that activity has been saved when persistence failed.

### 6.5 Stale or unavailable saved summary

If an activity row exists but its detailed summary cannot be shown:

- Keep the basic activity metadata if it is still valid.
- Explain that the earlier result details are no longer available in this browser.
- Offer `Run again` where the workflow is still available.

Do not reconstruct an old result by calling the current API and pretending it is the original result.

---

## 7. Local data, privacy, and retention

### 7.1 Storage boundary

V1 history is browser-local. No backend history endpoint, login, account profile, or cross-device synchronization is part of this screen.

Implement access through a small storage abstraction so the UI does not depend directly on `localStorage` or another browser storage API. The chosen backing store should be appropriate for the compact, bounded data model and tested for quota and access failures.

### 7.2 Data minimization

Store only the minimum information needed for the activity list and any safe summary that the product intentionally supports.

Potential metadata fields, subject to actual workflow outputs and data policy:

- Local activity record ID.
- Activity type.
- Retailer ID, if returned and safe to retain.
- Retailer display name and minimal disambiguating metadata, if returned.
- Local activity timestamp.
- Normalized outcome category for assessment activities, if supported.
- A compact, explicitly approved display summary, if allowed.
- Schema version.

Do not store:

- API keys, credentials, authorization headers, or tokens.
- Raw provider requests or responses.
- Unnecessary personal data.
- Full receipts, order numbers, or payment details.
- Unneeded product or purchase attributes.
- Provider evidence payloads or entire retailer records merely to render the history list.

The exact fields retained in activity entries must be reviewed against Pricemend's current API terms and retention/caching restrictions before implementation. Do not assume a caching allowance or duration from an earlier discussion. If permission for retaining result details is unclear, retain only minimal activity metadata and offer a fresh check rather than saving provider content.

### 7.3 Retention and bounds

The activity store must be bounded so it cannot grow indefinitely. Define the maximum number of entries and any expiry policy in one configuration location, and document the chosen values in the final data policy after provider-term review.

Do not silently invent a retention duration or present local history as permanent. Explain that browser cleanup, private browsing, storage restrictions, or a different device/browser can make the activity unavailable.

### 7.4 User controls and security

- Provide the clear-all control described above.
- Treat stored content as untrusted input when rendering.
- Do not use `dangerouslySetInnerHTML` for stored labels or excerpts.
- Never store secrets in browser storage.
- Keep the local storage implementation behind a typed repository/service interface.
- Handle schema migration or safe reset when the stored version changes.

---

## 8. Data model and frontend architecture

The following is an **internal UI/domain model**, not a Pricemend API schema. Adapt it only after API reconnaissance and provider-term review.

```ts
export type ActivityType =
  | "policy_research"
  | "return_check"
  | "price_check";

export type ActivityOutcome =
  | "identified"
  | "not_identified"
  | "insufficient_information"
  | "inconclusive"
  | "unavailable"
  | "not_applicable";

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  occurredAt: string;
  retailer?: {
    id?: string;
    name: string;
    region?: string;
    domain?: string;
  };
  outcome?: ActivityOutcome;
  summaryAvailability: "available" | "not_retained";
  summary?: ActivitySummary;
  schemaVersion: number;
}

export interface ActivitySummary {
  title: string;
  explanation?: string;
  checkedAt?: string;
  sourceCheckedAt?: string;
  // Include only a deliberately approved, minimal set of display facts.
}
```

Implementation notes:

- Use a discriminated union for activity-specific details if the final data model needs different summary structures.
- Keep provider response types separate from local activity types.
- Normalize activity entries in feature/domain code, not inside table components.
- Keep storage serialization/deserialization in an infrastructure adapter.
- Validate and version deserialized data before exposing it to React.
- The UI must not infer provider semantics from field presence or HTTP status.
- Avoid storing the entire backend response in a generic `payload` field.

### 8.1 Suggested frontend structure

```text
frontend/src/features/history/
  pages/
    activity-page.tsx
  components/
    activity-ledger.tsx
    activity-table.tsx
    activity-mobile-list.tsx
    activity-row.tsx
    activity-filters.tsx
    activity-empty-state.tsx
    activity-storage-notice.tsx
    clear-activity-dialog.tsx
    activity-summary-dialog.tsx
  hooks/
    use-activity.ts
    use-activity-filters.ts
  domain/
    activity.types.ts
    activity-normalizer.ts
    activity-filters.ts
  infrastructure/
    activity-storage.ts
    activity-storage.schema.ts
```

Names may be adjusted to match the established repository conventions, but responsibilities should remain separated.

### 8.2 Routing and navigation

- Route: `/history`.
- The global header exposes a compact `My Activity` navigation item, as established in Screen 01.
- The logo returns to `/`.
- Row actions use the application's established routes for retailer details, eligibility, and price-adjustment workflows.
- Preserve an appropriate back/navigation path without creating a special history-only navigation system.

---

## 9. Interaction behavior

### 9.1 Search

- Local filtering only; no API call.
- Trim leading/trailing whitespace for matching while preserving the user's visible input.
- Case-insensitive matching.
- Debouncing is unnecessary for a small bounded local collection; avoid adding complexity unless performance measurements justify it.
- Clear search returns the full filtered set.

### 9.2 Filters

- Default activity filter: All activity.
- Filters can be combined with retailer search.
- Filter changes update the list immediately.
- Clearing filters restores the complete local list.
- Keep selected filter state in the page for the current visit; persistence across reloads is not required in V1.

### 9.3 Sorting

- Default sort: newest activity first.
- Use the stored timestamp, not the retailer's source-checked timestamp.
- Handle invalid timestamps safely and keep malformed records out of the normal list.

### 9.4 Duplicate and failed entries

- Do not create duplicate history rows because of rerenders or repeated hydration.
- Record one event per deliberate workflow completion/attempt according to the product's activity policy.
- Do not record transient input edits or navigation.
- Distinguish an assessment that completed with an inconclusive outcome from a request that failed before a usable assessment was returned.

---

## 10. Accessibility requirements

- Use semantic page headings and a meaningful heading hierarchy.
- Use a semantic table on desktop with `<caption>`, `<thead>`, `<tbody>`, and scoped column headers.
- Provide an accessible mobile representation with logical reading order.
- All filters and actions must have persistent accessible labels.
- Do not rely on color alone to communicate activity type or assessment outcome.
- Use visible keyboard focus states consistent with the global design system.
- The clear-history confirmation must be an accessible dialog with focus management, Escape behavior where appropriate, and focus restoration.
- Announce result counts or meaningful filter changes politely without excessively announcing every keystroke.
- Ensure row actions have descriptive names that identify the associated retailer/activity, where necessary.
- Respect reduced-motion preferences.
- Target WCAG 2.2 AA and the global responsive/accessibility requirements.

---

## 11. Responsive behavior

### Desktop

- Render the full ledger table.
- Keep the page aligned to the spacious centered content grid.
- Place search and activity filters above the table.
- Keep the clear-history action secondary.

### Tablet

- Reduce nonessential column spacing.
- Reflow controls when needed.
- Keep the core activity fields visible.
- Switch to stacked rows if the table becomes cramped rather than introducing horizontal scrolling for essential content.

### Mobile

- Render stacked rows, not a compressed multi-column table.
- Put retailer name and activity type first.
- Keep outcome and date readable.
- Use full-width or comfortably sized controls where appropriate.
- Ensure clear-history remains discoverable but visually secondary.
- Avoid hover-only actions.

Test reflow at 320 CSS pixels and zoom/resizing behavior in line with the project-wide accessibility test plan.

---

## 12. Motion and visual states

Use the global motion tokens:

- Fast: 160ms.
- Normal: 220ms.
- Relaxed: 280ms.
- Natural-out easing: `cubic-bezier(0.22,1,0.36,1)`.

Appropriate behavior:

- Subtle row hover/focus surface change on pointer-capable devices.
- Gentle filter result transition only if it does not impair comprehension or performance.
- Calm dialog entrance/exit.
- No animated counters, chart transitions, bounce effects, or attention-grabbing row movement.
- Respect `prefers-reduced-motion`.

---

## 13. Error handling and observability

- Browser storage read/write errors must be handled locally and must not take down other app features.
- Never show stack traces, provider credentials, raw response bodies, or internal exception messages.
- Log useful diagnostic details in development without logging unnecessary user-provided purchase information.
- Do not automatically send local activity records to analytics or telemetry in V1.
- If the app cannot persist an activity after a workflow, tell the consumer that the current result may not appear in My Activity after leaving or refreshing the page.

---

## 14. Testing and acceptance criteria

### Functional tests

- First-use empty state appears only after storage hydration confirms no entries exist.
- A saved policy research entry displays as policy research, not an assessment.
- Return and price assessments display the correct normalized activity type and only a supported outcome.
- Newest entries appear first.
- Retailer search works locally and case-insensitively.
- Activity type filters work independently and in combination with search.
- Clearing filters restores the unfiltered set.
- View summary is available only when a valid summary was intentionally retained.
- Run again routes to the correct workflow and does not silently reuse old purchase details.
- Missing/stale retailer IDs do not cause incorrect retailer preselection.
- Clear activity requires confirmation and updates the list only after successful deletion.
- Invalid stored records do not crash the page.
- Storage quota/read/write errors are handled without breaking other application features.
- No fabricated activity, dates, outcomes, retailer details, statistics, or financial totals appear.

### Accessibility tests

- Keyboard-only navigation covers search, filters, row actions, dialogs, and navigation.
- Focus is visible and logical.
- Table headers are announced correctly by screen readers.
- Mobile list reading order is understandable.
- Dialog focus is trapped appropriately and restored on close.
- Outcome/type meaning is not communicated by color alone.
- Automated axe checks pass, followed by manual screen-reader verification.

### Responsive tests

- Desktop table remains legible at standard desktop widths.
- Intermediate widths do not clip essential information.
- Mobile uses stacked rows and has no required horizontal scroll.
- Controls remain usable at 320 CSS px and with touch input.

### Security/privacy tests

- No credentials or API keys are present in stored entries.
- Raw provider payloads are not persisted.
- Stored strings are rendered as text, not executable markup.
- Storage data is schema-validated.
- Clear activity removes only local PolicyPilot activity and does not claim to delete provider/retailer records.
- Provider data retention and caching permissions are verified before saving any provider-derived summary.

---

## 15. Dependencies and unresolved decisions

These items require confirmation during API and policy reconnaissance; do not invent them during implementation:

1. Which retailer identity fields are returned consistently and can safely be retained locally.
2. Which provider outcome fields and enum semantics support a normalized activity status.
3. Whether any provider-derived summary/evidence can be retained in browser storage, and for how long.
4. Whether current Pricemend terms impose caching, retention, or display restrictions relevant to local activity.
5. The bounded maximum number of local entries and any expiry behavior, to be finalized after storage and terms review.

Until those items are verified, implement the activity list using minimal locally generated metadata and only persist provider-derived information that has been explicitly approved.

---

## 16. Definition of done

Screen 08 is complete when:

- The desktop compact ledger and mobile stacked list both match the locked PolicyPilot design system.
- Policy research, return checks, and price checks are clearly differentiated.
- Outcomes are shown only when supported by verified assessment semantics.
- Search and filters operate locally.
- Empty, filtered-empty, hydration, stale-summary, and storage-error states are implemented.
- Clear activity works with accessible confirmation.
- Local-only behavior is accurately explained.
- No account, cloud sync, purchase-management, fabricated metrics, or unsupported financial claims have been introduced.
- Automated tests and required manual accessibility checks pass.
- All unresolved provider-term and retention dependencies are recorded rather than guessed.


---

## Addendum — Current Pricemend terms and V1 activity retention (2026-12-26)

The current official Pricemend terms inspected on 2026-12-26 allow retailer IDs to be retained without a fixed expiry and allow a retailer record to be cached for up to 30 days. To keep V1 simple and conservative, PolicyPilot activity rows must expire no later than 30 days after creation. Keep at most 50 rows. Do not persist raw provider responses, full policy records, evidence excerpts, source payloads or MCP execution output. Store only the minimal activity metadata needed by the ledger (activity type, created timestamp, canonical retailer ID and, only if approved as minimal display metadata, the retailer display name/coarse outcome label). Re-check the terms before deployment.

The activity screen must explain that entries are local to this browser and may be removed by browser storage cleanup or after the 30-day app retention window.
