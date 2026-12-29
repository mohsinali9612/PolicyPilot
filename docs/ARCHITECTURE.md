# PolicyPilot — Technical Architecture

**Status:** Locked V1 architecture  
**Frontend:** React + TypeScript + Vite  
**Backend:** Python + FastAPI  
**Integration:** Pricemend REST API (core) and remote MCP (isolated developer feature)  
**Database:** None in V1

## 1. High-level structure

```mermaid
flowchart LR
  C[Consumer / Developer Browser] --> F[React + TypeScript Frontend]
  F -->|PolicyPilot API| B[FastAPI Backend]
  B --> A[Pricemend REST Adapter]
  A --> R[Pricemend REST API]
  B --> M[Pricemend MCP Client]
  M --> S[Pricemend Remote MCP Server]
  F --> L[(Browser-local activity metadata)]
```

The browser communicates only with PolicyPilot's backend for Pricemend access. The API key and MCP authentication headers remain server-side. MCP must not be required for the three consumer workflows.

## 2. Frontend stack

- React + TypeScript + Vite.
- Tailwind CSS with explicit PolicyPilot design tokens; shadcn/ui primitives may be used but restyled to the locked system.
- React Router.
- TanStack Query for remote request lifecycle, caching rules and invalidation.
- React Hook Form + Zod for multi-step forms and client validation.
- date-fns for date display/calculation formatting only; never substitute a locally invented policy deadline algorithm.
- Lucide icons.
- Playwright, Vitest and Testing Library as appropriate; axe-core for automated accessibility checks.

## 3. Backend stack

- Python 3.12+ (select an actively supported compatible version during scaffold).
- FastAPI.
- Pydantic v2.
- `httpx` async client for REST.
- `pydantic-settings` for environment settings.
- Official MCP Python SDK (or current supported client) for streamable HTTP server connection.
- `pytest`, `respx` or equivalent for provider HTTP tests, Ruff and type checking.

Use pinned, compatible dependencies and document exact versions in project files. Do not select a stale MCP SDK API from memory; verify the current official package/client interface.

## 4. Backend organization

Suggested layout:

```text
backend/
  app/
    main.py
    core/                 # settings, logging, request IDs, errors
    api/v1/routes/        # PolicyPilot-owned HTTP routes
    domain/models/        # stable normalized domain models
    schemas/              # API request/response DTOs
    services/             # application use cases
    infrastructure/
      pricemend/           # REST client, adapter, response parsers
      mcp/                 # remote MCP session, discovery, execution
  tests/
```

The Pricemend adapter is the only place that should understand provider-specific endpoint paths, field names, confidence values and raw response quirks. Normalize into stable PolicyPilot models. Never leak arbitrary provider JSON to the frontend as the primary contract.

## 5. Frontend organization

```text
frontend/src/
  app/                    # router, app providers
  components/             # shared layout and custom UI primitives
  features/
    overview/
    retailers/
    eligibility/
    price-adjustment/
    history/
    about/
    developer-mcp-lab/
  lib/                    # API client, formatting, utilities
  hooks/
  styles/                 # design tokens, typography
  types/                  # shared frontend domain types
```

Use feature-oriented organization. Do not create a generic abstraction for a single use case unless it improves clarity or testability.

## 6. PolicyPilot backend routes (internal contract)

These are PolicyPilot-owned routes, not Pricemend routes. Claude Code may refine names while preserving responsibilities:

- `GET /api/v1/retailers/search?q=...&country=...`
- `GET /api/v1/retailers/{retailer_id}`
- `POST /api/v1/eligibility/assess`
- `POST /api/v1/price-adjustment/assess`
- `GET /api/v1/about/data-sources` (static facts or minimal provider metadata only when supported)
- `GET /api/v1/developer/mcp/tools`
- `POST /api/v1/developer/mcp/tools/{tool_name}/execute`
- `GET /health`

Use typed request/response schemas, stable error envelopes and request correlation IDs. Do not expose the provider API key.

## 7. Integration approach

- Core consumer features use REST.
- MCP is isolated to the Developer Lab and may share backend domain models only after explicit normalization.
- Do not call both REST and MCP for the same consumer task as a fallback unless there is a documented reason and no duplicate billing/safety issue.
- No database. Activity metadata is stored in the browser under the retention rules in `DATA_AND_SECURITY.md`.
- No backend caching of provider records in V1 unless necessary and explicitly implemented within current provider terms. Default: no persistent provider-record cache.

## 8. Error handling

Normalize provider network errors, timeouts, 401/403, 404, 409/422, 429, 5xx, invalid JSON and unknown response shapes separately. Do not infer assessment results from transport status. Return user-safe messages plus correlation ID; log sanitized diagnostics only. Do not retry POST requests automatically unless idempotency/safe retry is confirmed.

## 9. Environment and secret management

Backend environment variables:

- `PRICEMEND_BASE_URL=https://pricemend.com`
- `PRICEMEND_API_KEY=` (optional for public example-store evaluation)
- `PRICEMEND_AUTH_HEADER=Authorization` (or a documented alternative if chosen)
- `PRICEMEND_TIMEOUT_SECONDS=15`
- `MCP_SERVER_URL=https://pricemend.com/mcp`
- `APP_ENV=development`
- `CORS_ORIGINS=http://localhost:5173`

Never put secrets in Vite `VITE_*` variables. `.env.example` contains placeholders only. `.env` must be gitignored.
