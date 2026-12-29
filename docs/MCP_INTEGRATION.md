# PolicyPilot — Pricemend MCP Integration

**MCP endpoint:** `https://pricemend.com/mcp`  
**Transport:** Streamable HTTP, as stated on the current official MCP page.  
**V1 location:** Backend only; surfaced in `/developer/mcp-lab`.

## 1. Principles

- MCP is a developer demonstration feature, not a dependency for core consumer workflows.
- Browser never connects to the provider MCP endpoint directly.
- Backend owns the MCP session, credentials, discovery, schema validation, tool allow-list and execution.
- Discover tool names and input schemas live through MCP `tools/list`.
- Do not assume the public website tool list is exhaustive or current.
- Never expose every discovered tool automatically.

## 2. Connection lifecycle

1. Read `MCP_SERVER_URL` and optional provider credential from backend settings.
2. Establish/initialize a session using the current official MCP Python SDK client API over Streamable HTTP.
3. Discover tools and schemas.
4. Normalize discovered tool metadata for the backend-owned API.
5. Apply an explicit safety allow-list.
6. Execute only allowed tools, with server-side schema validation and timeouts.
7. Close/recycle sessions safely; handle disconnect and rediscovery.

Verify SDK usage/version from official documentation during implementation; do not write against an obsolete constructor or transport API.

## 3. V1 tool allow-list

Candidate read-oriented tools named on the public page:

- `find_store`
- `store_policy`
- `return_deadline`
- `eligibility`
- `price_adjustment_rules`
- `check_price`
- `price_history`
- `statutory_rights`
- `coverage`

Each candidate must be inspected from live `tools/list` output. Confirm description, JSON schema, annotations (including read-only/destructive hints when supplied), and real behavior. Keep the list configurable in backend settings/code. Unknown or unreviewed tools are not executable.

## 4. Excluded by default

Exclude tools related to:

- Receipt parsing/ingestion or any tool that may receive PII or receipt content.
- Starting returns, claim creation, filing, status updates, sending email/message or other external side effects.
- Bulk dataset download/export or data redistribution.
- Dispute/evidence package operations, underwriting, claim routing, transaction matching, merchant score.
- Checkout execution, UCP actions, import duty, HTS lookups, product recall operations or unrelated domains.

A tool with ambiguous side effects is excluded until manually reviewed and approved. Do not rely solely on an MCP `readOnlyHint` if actual behavior contradicts it.

## 5. Schema handling

- Store the live discovered schema for the session and optionally a sanitized schema snapshot for test purposes.
- Validate all arguments server-side using the current discovered JSON Schema or an equivalent validated model.
- Support only schema features the UI can represent. If unsupported keywords/unions appear, provide a raw JSON editor for the developer only where validation remains strict, or mark the tool unavailable with an explanation.
- Do not silently drop unknown fields or fill defaults that are not in schema.
- Do not coerce booleans/numbers/enum values based on display labels without a correct mapping.

## 6. Backend-owned endpoints

Recommended internal API:

- `GET /api/v1/developer/mcp/status`
- `GET /api/v1/developer/mcp/tools`
- `POST /api/v1/developer/mcp/tools/{tool_name}/execute`

These are PolicyPilot routes only. Return normalized status/tool definitions/result envelopes. Do not expose transport headers, API key, session IDs or unfiltered provider internals to the browser.

## 7. Execution controls

- Enforce allow-list server-side, not only in the React UI.
- Timeout each execution; impose request-size and per-session call controls.
- Prevent duplicate requests from a repeated click.
- Use correlation IDs and sanitized error details.
- Do not auto-retry a potentially side-effecting call.
- Render returned text as text, not HTML. Raw JSON must be escaped and copyable.
- Do not store execution output history in V1.

## 8. Test plan

- MCP initialize/connect success and failure.
- Tool discovery success, empty list, malformed schema, remote error and timeout.
- Allow-listed vs excluded tool enforcement.
- Required/optional/enum/nullable/object/array schema validation.
- Execution success with structured and text content.
- Execution error and transport timeout.
- Secret redaction and log sanitization.
- UI responsive layout and accessible execution announcements.

---

## 9. Verified live discovery (2026-12-27)

- SDK: `mcp` 2.4.1 (Python >= 3.11). Client: `async with mcp.Client(url, read_timeout_seconds=30)`, then `list_tools(cursor=)` / `call_tool(name, args)`. Negotiated protocol `2026-07-28`, server name `pricemend`.
- 30 tools. Snapshot of names and reviewed schemas: `backend/tests/fixtures/pricemend/mcp_tools_reviewed.json`.
- **Every tool declares `readOnlyHint: true`**, including `start_return`, `prepare_claim` and `parse_receipt`. The hint is not usable for safety; only our allow-list is.
- No tool declares `outputSchema`. Results are one `text` content block containing JSON. Failures are `isError: true` with plain text (may include validator internals: sanitize).
- Schemas are simple: string, boolean, integer, `anyOf [string, null]`. No enums or nested objects; allowed values such as `channel` appear only in descriptions.
- `find_store`, `coverage` and `store_policy` were executed. `store_policy` answered after the REST keyless limit was hit, so MCP quota is counted differently; exact limit unverified.

### Reviewed allow-list

`find_store`, `store_policy`, `return_deadline`, `eligibility`, `price_adjustment_rules`, `statutory_rights`, `price_history`, `coverage`.

`check_price` is **held out pending owner approval**: read-only, but `openWorldHint: true` and accepts a product URL that the provider fetches live. All other tools are excluded.
