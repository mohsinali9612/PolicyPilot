# Screen 10 — Developer Lab / MCP Explorer

**Status:** Design locked  
**Selected composition:** Option A — Split-pane MCP Workbench  
**Route:** `/developer/mcp-lab`  
**Primary purpose:** Demonstrate a real, safe, schema-driven integration with Pricemend's remote MCP server.

## 1. Locked composition

A three-area developer workbench:

1. **Tool Explorer — left:** connection/discovery status, discovered tools and search/filter.
2. **Tool Configuration — center:** selected tool description, input schema and schema-driven input form.
3. **Execution Output — right:** execution state, duration where known, structured output and raw JSON.

The workbench belongs to a separate developer area, not the consumer navigation. Use the same overall brand, typography and colors but allow denser technical data. This screen is the intentional exception to the otherwise single-column consumer layout.

## 2. Connection and discovery

- Pricemend's published MCP endpoint is `https://pricemend.com/mcp` and its public page describes Streamable HTTP transport.
- Establish the MCP session from the backend using the current official MCP Python SDK or another supported server-side MCP client. Confirm SDK API/version during implementation.
- Discover tools and their JSON input schemas from the live server (`tools/list`). Never fabricate or hardcode a guessed tool schema.
- Connection, initialization, tool discovery, execution, timeout and remote-server failures must be represented as distinct UI states.
- A successful MCP handshake means the server/session is reachable; it does not prove every tool is authorized or every retailer is available.

## 3. Safe tool exposure

The public MCP page currently lists tools such as `find_store`, `store_policy`, `return_deadline`, `eligibility`, `price_adjustment_rules`, `check_price`, `price_history`, `statutory_rights` and `coverage`, alongside operational or sensitive capabilities.

For V1, expose only a reviewed allow-list of read-oriented policy and coverage tools after their live schemas and behavior have been inspected. Candidate tools include the policy/search/eligibility/price-rule/coverage group above. An allow-list entry must be explicit in backend configuration and tied to an observed schema/version or discovery snapshot.

Do not make arbitrary discovered tools executable. Exclude receipt parsing (personal data), starting/filing/claim-mutating operations, outbound messaging, account/claim management, bulk dataset export and unrelated tariffs/recalls/underwriting/dispute tools from the default playground. Any tool that can create a side effect must remain excluded unless the product owner approves a separate guarded workflow.

## 4. Schema-driven configuration

- Show the selected tool's name and provider description.
- Render required and optional parameters from the discovered input schema.
- Support strings, numbers, booleans, enums, arrays/objects and nullable fields only where the schema requires them and the UI can represent them safely.
- Validate input on the backend against the discovered/approved schema before execution.
- Keep raw JSON mode optional and restricted to advanced view; never trust browser validation alone.
- Unknown schema constructs must fail closed with a useful explanation; do not silently drop parameters.

## 5. Execution and output

- Execute calls server-side; the browser never connects directly to Pricemend MCP and never receives the API key.
- Prevent accidental double execution; apply server-side timeout, request size and rate controls.
- Display tool execution status separately from the semantic content of its result.
- Render structured content and a readable raw JSON view. Escape untrusted text; never inject raw HTML.
- Provide Copy JSON and Clear Output controls. Do not persist output history in V1.
- Redact secrets and sensitive input values in logs. Never expose transport headers, credentials or server stack traces.
- Empty, textual, structured, error and unknown result content must all be handled gracefully.

## 6. Desktop, tablet and mobile layout

- Desktop: left tool catalog, central configuration and right output panel with aligned independent scroll regions where sensible.
- Tablet: tool explorer becomes a collapsible/selectable region; configuration and output remain clearly separated.
- Mobile: present a sequential single-column flow with explicit `Tools`, `Configure`, and `Output` navigation/sections. Do not squeeze three desktop panes into tiny columns.
- Maintain keyboard access, focus order, visible focus, labeled controls and screen-reader announcements for connection/execution states.

## 7. Components and backend responsibilities

Suggested frontend components: `McpLabPage`, `McpConnectionStatus`, `McpToolExplorer`, `McpToolListItem`, `McpToolDetails`, `McpSchemaForm`, `McpJsonInput`, `McpExecutionPanel`, `McpStructuredResult`, `McpRawJsonViewer`.

Backend responsibilities: MCP session lifecycle, live tool discovery, allow-list enforcement, schema validation, request execution, timeouts, sanitization and normalized error responses. The backend should expose only its own `/api/v1/developer/mcp/...` endpoints.

## 8. Acceptance criteria

- [ ] Live MCP tool discovery is used; names/schemas are not guessed.
- [ ] Only explicitly approved read-oriented tools are executable.
- [ ] Side-effecting, receipt/PII, bulk-export and unrelated tools are excluded.
- [ ] API key is server-only and never appears in frontend bundles, responses or logs.
- [ ] Input validation is performed server-side against the approved live schema.
- [ ] Connection/discovery/execution/timeout errors are distinct.
- [ ] Structured and raw output are safe to render.
- [ ] No execution output history is persisted in V1.
- [ ] Desktop, tablet and mobile workflows remain usable.
