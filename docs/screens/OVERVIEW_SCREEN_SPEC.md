# Screen 01 — Overview / Home

**Status:** Design locked  
**Selected composition:** Option A — Intent-led Hero  
**Route:** `/`  
**Primary purpose:** Help a consumer choose one of PolicyPilot's three primary tasks immediately.

## 1. Locked composition

The Overview is a calm, task-led entry point, not a dashboard. It uses a prominent editorial hero, three equally weighted consumer tasks, a restrained direct retailer-search shortcut, recent local activity, a short explanation of how the product works, and a compact trust/attribution section.

### Locked copy

- Eyebrow: `YOUR PURCHASE COMPANION`
- Headline: `Make more confident decisions about every purchase.`
- Supporting copy: `Understand retailer policies, check your return options and explore potential price adjustments — with information backed by identifiable sources.`

### Header

- PolicyPilot mark/wordmark at the left; selecting it returns home.
- `My Activity` on the right.
- No profile, notifications, account menu or account creation in V1.

### Three primary tasks

1. **Understand a retailer's policy** — CTA: `Explore retailer policies` — `/retailers`
2. **Check return eligibility** — CTA: `Check a purchase` — `/eligibility`
3. **Check a price adjustment** — CTA: `Explore price adjustment` — `/price-adjustment`

All three receive equal visual priority. Avoid implying that one task is more important or more available than another.

## 2. Lower-page content order

1. Direct retailer search shortcut. It reuses the Retailer Explorer's explicit-submit behavior and passes the submitted query to `/retailers`.
2. Recent activity, with at most three local entries. If no activity exists, show a genuine first-use empty state, not fabricated examples.
3. `How PolicyPilot works` — three concise steps: find a retailer, understand available policy information, explore an assessment where supported.
4. Trust and data-source attribution: clearly identify Pricemend as the underlying provider, and identify PolicyPilot as an independent demonstration project.
5. Footer links: About & Data Sources, and a separate Developer Lab link. Do not place developer controls among the consumer tasks.

## 3. First-use and data states

- First visit: show the full task choices and a friendly empty state for activity.
- Recent activity unavailable: explain that browser-local storage may be unavailable; do not silently fabricate or show stale mock records.
- API health is not a prerequisite to rendering the home screen.
- Never show fake retailer counts, coverage claims, testimonials, ratings, savings totals, popularity statistics or sample purchases as real data.

## 4. Design system

Use the locked global system: Warm Contemporary Finance, Bricolage Grotesque / DM Sans / IBM Plex Mono, Mineral Sage, Spacious Consumer Workspace, Softly Elevated Surfaces, Evidence-first Presentation, Soft & Organic motion, and Device-aware Interaction Experience. No persistent sidebar, no dense bento dashboard, no generic blue SaaS theme.

## 5. Responsive and accessibility

- Keep the hero and task choices in a clear vertical reading order.
- Desktop may present the three primary task actions in a single aligned row; tablet and mobile stack them without changing priority.
- Use semantic headings, anchors for navigation, visible keyboard focus, clear accessible names and minimum touch targets.
- No hover-only task affordances; respect reduced motion and 200%/400% zoom/reflow expectations.

## 6. Frontend behavior

- Suggested components: `OverviewPage`, `OverviewHero`, `PrimaryTaskLinks`, `RetailerSearchShortcut`, `RecentActivityPreview`, `HowItWorks`, `TrustAttribution`, `SiteFooter`.
- Reuse shared components; do not duplicate retailer search logic.
- Recent activity uses the approved browser-local activity repository and retention rules in `DATA_AND_SECURITY.md`.
- Avoid making API calls just to render the landing page, apart from a user-submitted retailer search.

## 7. Acceptance criteria

- [ ] The headline and supporting copy match the locked copy above.
- [ ] Three primary tasks are equally prominent and navigate to the correct routes.
- [ ] Direct search submits explicitly and reuses the Retailer Explorer workflow.
- [ ] First-use empty state is honest; no fabricated statistics or history.
- [ ] Attribution identifies Pricemend and independent-demo status accurately.
- [ ] Developer Lab remains separate from consumer navigation.
- [ ] Layout is responsive, keyboard-operable and accessible.
