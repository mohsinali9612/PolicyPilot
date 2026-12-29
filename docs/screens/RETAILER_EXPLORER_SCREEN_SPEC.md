# Screen 02 — Retailer Explorer

**Status:** Design locked  
**Selected composition:** Option A — Focused Search & Vertical Results  
**Route:** `/retailers`  
**Primary purpose:** Let a consumer find the correct retailer identity before viewing its policy.

## 1. Locked composition

A focused page with a short introduction, one dominant explicit-submit search field, and a vertical list of results. Search is not a dashboard, card grid, autocomplete dropdown or retailer popularity directory.

### Locked introductory copy

- Eyebrow: `RETAILER EXPLORER`
- Heading: `Find a retailer.`
- Supporting copy: `Explore return policies, conditions, fees and price-adjustment information.`

## 2. Search behavior

- Use Pricemend's verified `GET /v1/search` operation with required `q`; optional `country` may be offered only if the design supports a real country filter.
- Submitting is explicit through Enter or the Search action. Do not call the provider on every keystroke.
- Trim surrounding whitespace; reject blank input; retain the query during loading and when returning from a retailer detail page.
- Prevent duplicate submissions and stale responses from overwriting newer queries. Cancel or disregard superseded requests.
- Search matching behavior and exact response fields must be confirmed against live responses. The canonical retailer identifier returned by Pricemend is authoritative for downstream requests.
- `GET /v1/retailers` is a distinct filterable directory operation; do not assume it is interchangeable with fuzzy search. Add browse/filter behavior only if it is part of the approved requirements and verified data shape.

## 3. Result rows

Each row may show only fields verified in the actual response and normalized domain model, such as:

- Retailer display name.
- Country/region or domain, when provided and useful to disambiguate.
- Category/industry metadata, only if returned.
- A short availability or confidence hint, only when grounded in a provider field with understood semantics.

Do not invent retailer logos, flags, popularity, ratings, coverage percentages, return windows or price-adjustment claims in search results. Keep the exact retailer ID internal to the consumer flow, but preserve it for navigation and provider requests.

Ambiguous results must remain distinguishable by grounded data (for example, country or domain when actually supplied). Never silently select a result on the consumer's behalf when identity remains ambiguous.

## 4. States

- Initial: empty search prompt and guidance.
- Loading: restrained skeleton/inline progress; prevent repeated submission.
- Results: vertical list, readable names and factual differentiators.
- No results: explain that no match was returned; allow editing the query.
- API/provider error: distinguish service failure from zero matches; show retry.
- Partial response: render known values and label unavailable data honestly.
- Stale request: ignore responses for an older query.

Do not reveal stack traces, credentials, provider headers or internal errors to consumers.

## 5. Navigation and state

Selecting a row navigates to `/retailers/{retailerId}` using the exact canonical ID. Preserve the submitted search query and return path where practical. The Overview search shortcut must use the same behavior and must not create a second search implementation.

## 6. Components

Suggested components: `RetailerExplorerPage`, `RetailerSearchForm`, `RetailerSearchResults`, `RetailerResultRow`, `SearchEmptyState`, `SearchLoadingState`, `SearchErrorState`. Keep provider request/response mapping in the backend adapter.

## 7. Accessibility and responsive behavior

- Label the search input explicitly; placeholder text is not a label.
- Submit and clear actions work by keyboard and touch.
- Announce result count, loading and errors to assistive technology without excessive announcements.
- Use a vertical list at all breakpoints; rows stack their metadata on narrow screens.
- Maintain visible focus and 44×44px preferred touch targets.

## 8. Acceptance criteria

- [ ] Search is explicit-submit, not per-keystroke.
- [ ] Search uses the verified Pricemend search contract.
- [ ] Canonical retailer ID is preserved end-to-end.
- [ ] Ambiguous results are not automatically selected.
- [ ] No-results and provider-error states differ.
- [ ] Old requests cannot replace current results.
- [ ] The Overview shortcut reuses this implementation.
- [ ] No invented ratings, popularity, logos or policy claims appear.
