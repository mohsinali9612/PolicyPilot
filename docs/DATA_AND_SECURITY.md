# PolicyPilot — Data, Privacy, Security & Provider Terms

## 1. Data-minimization rules

V1 has no login, server-side user database, receipt upload, email ingestion or purchase account. Collect only the inputs required to run the requested assessment and do not retain them after the workflow unless the user explicitly chooses a local feature that is within the approved retention rules.

Never collect or persist shopper name, email, phone, payment card, order number, receipt image, receipt text or unrelated personal data in V1.

## 2. Browser-local My Activity

My Activity is local to the current browser profile and is not synchronized. It may store a bounded list (maximum 50 rows) of minimal activity metadata, such as activity type, local timestamp, canonical retailer ID, consumer display name and normalized coarse outcome label, only for up to 30 days. Expire older non-ID activity metadata on access/startup. Retailer IDs may be retained longer under the current terms, but V1 may simply expire complete activity rows at 30 days for simplicity.

Do not persist raw provider requests/responses, policy record content, source excerpts, full evidence payloads, receipt/purchase identifiers, credentials or sensitive tool output. Do not persist MCP execution output. Browser storage failures must not block core functionality; explain that local history is unavailable.

The activity store is bounded and versioned. Clear-all requires confirmation. Stored values are untrusted and must be rendered safely. Do not use `dangerouslySetInnerHTML`.

## 3. Pricemend terms inspected

Official terms inspected on 2026-12-26: https://pricemend.com/terms

The API/MCP/data section currently states that records may be used to answer users inside the integrator's own product; records may not be resold, sublicensed, redistributed as a dataset/feed/API or used to build/train a competing dataset; retailer IDs may be retained indefinitely; retailer records may be cached for up to 30 days; and when a trial/plan ends cached records must be deleted within 30 days. No scraping/corpus copying is allowed.

Re-check the terms before deployment. This file is not legal advice. Do not build bulk exports, provider-data directories that redistribute records, long-lived raw caches or a competing dataset.

## 4. Secret management

- Store `PRICEMEND_API_KEY` and any MCP auth header value only in backend environment/secret manager.
- Never prefix secrets with `VITE_` or bundle them into the frontend.
- Never return provider request headers, keys or full auth errors to the client.
- Never log tokens or sensitive input values.
- `.env` must be ignored by Git and must not be included in ZIP/commit/deployment artifacts.
- `.env.example` contains empty placeholders only.

## 5. Backend and browser security

- Use HTTPS for provider connections.
- Validate all incoming request data with Pydantic and size limits.
- Restrict CORS to configured local/deployment origins.
- Use timeouts and safe error handling; never expose stack traces in production responses.
- Treat provider response fields, policy excerpts, MCP output and browser-local activity as untrusted content.
- Use standard text rendering; sanitize any rich content only if rich text is required and explicitly supported.
- Add request correlation IDs and sanitized logs.
- Do not implement arbitrary outbound URL fetching from frontend user input. For `product_url`, follow provider-supported behavior and validate scheme/size at boundary; do not create a server-side SSRF-capable generic fetcher.
- Apply an explicit MCP tool allow-list in the backend.

## 6. Consumer-facing disclosures

State plainly that:

- PolicyPilot is an independent demonstration project and is not affiliated with or endorsed by Pricemend or retailers.
- Pricemend supplies underlying provider data; retailer/source evidence is only shown when the provider returns it.
- Assessments are informational. Retailers make final decisions and policies can change.
- Browser-local activity is not account history and does not sync across devices.
- PolicyPilot does not submit returns, claims or price-adjustment requests in V1.

Do not claim legal advice, official retailer approval, independently audited data or guaranteed savings.
