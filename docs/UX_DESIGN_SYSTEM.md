# PolicyPilot — Locked UX & Visual Design System

**Status:** Global design decisions locked  
**Applies to:** All consumer screens and the Developer Lab (with the documented developer-density exception)

## 1. Brand identity — Warm Contemporary Finance

Approachable, reassuring, intelligent, contemporary and optimistic. Use warm surfaces, botanical tones, organic geometry and soft structured components. Avoid childish, luxury, sterile corporate or generic SaaS styling.

## 2. Typography — Expressive Contemporary

- Display/headlines: **Bricolage Grotesque**.
- Interface/body: **DM Sans**.
- Technical data/metadata: **IBM Plex Mono**.
- Major monetary values use DM Sans with tabular numerals, not monospace by default.
- Use Bricolage Grotesque prominently on hero/page headings/major section headings; never for long body text.
- Self-host licensed WOFF2 assets where permitted, keep license notices, use variable fonts if suitable and `font-display: swap`. Do not commit fonts without verifying license and file provenance.

## 3. Color — Mineral Sage

| Token | Value |
|---|---|
| Primary Sage Forest | `#456B5C` |
| Primary Dark / Deep Mineral | `#26352F` |
| Secondary Eucalyptus | `#91A897` |
| Dusty Rose accent | `#C78F86` |
| Muted Butter accent | `#D9C879` |
| Canvas / Mineral Mist | `#EEF1E8` |
| Surface / Soft Chalk | `#FBFCF7` |
| Border | `#D8DED3` |
| Pale Eucalyptus | `#E2E9DF` |
| Secondary text / Moss Grey | `#5A695F` |

Target an approximate distribution of 70% neutral surfaces, 15% primary green, 7% eucalyptus and 8% minor accents. This is an art-direction guide, not an exact pixel quota. Semantic success/warning/danger/info colors are independent and must pass contrast checks. Light-first; dark token foundation may be prepared but dark UI behavior is not a V1 priority.

## 4. Layout — Spacious Consumer Workspace

- Full-width canvas with restrained horizontal top header.
- Centered main content; no persistent sidebar for consumer pages.
- Mostly single-column vertical page flow; only use columns when the screen-specific design calls for them.
- Desktop content widths: 1200px wide, 920px standard, 720px reading, 680px form, 560px compact.
- Gutters: desktop 48px, tablet 24px, mobile 20px.
- 8-point spacing scale with 4px adjustments.
- Avoid bento grids, dense dashboards and multi-pane consumer layouts.
- Developer MCP Lab is the intentional exception and uses split panes at desktop widths.

## 5. Navigation — Task-oriented

Primary consumer intentions:
1. Understand a retailer's policy.
2. Check return eligibility.
3. Check a price adjustment.

Secondary: My Activity. Support: About & Data Sources. Developer Lab is a separate developer area at `/developer/mcp-lab`, reachable from the footer/direct route, not part of primary consumer navigation. Logo returns home. No account/profile controls in V1. Contextual back actions and workflow progress are preferred over feature tabs or a persistent sidebar.

## 6. Components — Softly Elevated Surfaces

- Canvas has no shadow.
- Resting surfaces use subtle elevation.
- Primary result/feature surfaces use moderate elevation.
- Menus/dialogs use the highest elevation.
- Radii: controls 12px, cards 16px, featured surfaces 20px.
- Shadow XS: `0 1px 3px rgba(38,53,47,.04)`.
- Shadow SM: `0 3px 10px rgba(38,53,47,.06)`.
- Shadow MD: `0 6px 18px rgba(38,53,47,.08)`.
- Shadow LG: `0 12px 32px rgba(38,53,47,.12)`.
- Buttons: 36px small, 44px medium, 48px large.
- Inputs: 48px default height; labels above inputs.
- Use cards for meaningful grouping, not for every paragraph or field. Group evidence and use dividers to avoid nested-card overload.

## 7. Information — Evidence-first Presentation

Every important policy claim must be traceable. When provided, show its value, explanation, source/provenance type, excerpt, URL, verification/confidence status, source-check/read timestamp and applicability/conditions.

Provenance, confidence, freshness and applicability are different concepts. A successful API request does not confirm a policy. Source last checked is not the same as retrieval time. Missing, not published, not checked, request failed, unknown and conflicting must remain distinct. Never invent percentages, source URL/excerpt/status, or a definitive conclusion unsupported by the response.

## 8. Motion — Soft & Organic

Durations: instant 100ms, fast 160ms, normal 220ms, relaxed 280ms, entrance 340ms, extended 420ms. Easing: natural out `cubic-bezier(0.22,1,0.36,1)`, natural in-out `cubic-bezier(.65,0,.35,1)`, gentle exit `cubic-bezier(.4,0,1,1)`. Gentle button elevation/compression, subtle interactive elevation, smooth accordion height/opacity, modest page fade/vertical movement. No exaggerated bounce. Respect `prefers-reduced-motion`.

## 9. Responsive — Device-aware Interaction Experience

Use responsive CSS and capabilities (`hover`, `pointer`, `any-pointer`, `prefers-reduced-motion`), not user-agent/mobile detection. Mouse hover may enhance but not gate functionality; touch uses direct tap; keyboard operation is complete; hybrid devices may use multiple input types. Preferred 44×44px touch targets. WCAG 2.2 AA, 320 CSS px reflow, semantic HTML, visible focus, screen-reader state announcements, accessible dialogs and no keyboard traps. Test 200% text and 400% zoom/reflow where applicable, axe-core, Lighthouse, Playwright, and manual VoiceOver/NVDA checks where available.

## 10. Design quality bar

Do not apply generic starter-template visual styling. Do not choose Inter, generic blue gradients, random charts, fake statistics, decorative bento grids or stock-looking illustrations unless separately approved. Build a small coherent design system, then use it consistently.
