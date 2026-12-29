# PolicyPilot

An independent demo for exploring retailer return and price-adjustment policies, built on Pricemend's REST API, with a developer workbench for its MCP server. Not affiliated with or endorsed by Pricemend or any retailer.

## Requirements

- [uv](https://docs.astral.sh/uv/) (installs Python 3.12 for you)
- Node.js and npm (developed with Node 26)

## Run locally

Optional: copy `.env.example` to `.env` and set `PRICEMEND_API_KEY`. Without a key only Pricemend's example retailers work, at 25 REST calls a day.

```bash
cp .env.example .env
```

Backend (terminal 1):

```bash
cd backend && uv sync && uv run uvicorn app.main:app --port 8000
```

Frontend (terminal 2):

```bash
cd frontend && npm ci && npm run dev
```

Open http://localhost:5173.

### Without using provider quota

A test stub serves placeholder data (names and quotes are visibly fake; only the retailer "Example Store" exists).

```bash
cd backend && uv run uvicorn tests.stub_provider:app --port 8799
```

Then start the backend with `PRICEMEND_BASE_URL=http://127.0.0.1:8799 MCP_SERVER_URL=http://127.0.0.1:8799/mcp`.

## Checks

```bash
cd backend && uv run pytest && uv run ruff check . && uv run ruff format --check . && uv run mypy
```

```bash
cd frontend && npm run typecheck && npm run lint && npm test && npm run build
```

```bash
cd frontend && npx playwright install chromium && npm run e2e
```

End-to-end tests run on the stub against the built site (ports 8799 and 8801) at desktop and mobile sizes, with axe accessibility checks. To use an already-installed Chromium instead of downloading one, set `PLAYWRIGHT_CHROMIUM` to its executable.

## Layout

- `backend/app/pricemend.py` is the only code that knows the provider's REST shapes.
- `backend/app/mcp_lab.py` runs MCP tools. Only those in `mcp_reviewed.json` can execute, and only while their schema matches it.
- `frontend/src/pages` has one file per screen (wizard and results share a file).
- `docs/` holds requirements and the verified API/MCP notes.

## Deployment (not yet deployed)

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): one Docker container, with a daily cap on provider calls.

## Known limitations

- Live data has been spot-checked on a handful of retailers only. The provider returned one undocumented price verdict; any further unknown one shows as inconclusive.
- Price checks use the current price you enter. There is no product lookup or matching.
- For retailers with no published return limit, no return deadline is shown (the provider's eligibility endpoint reports the price-adjustment window there).
- The provider gives no "missing information" signal for eligibility, so unclear cases show as inconclusive.
- Results are held in memory and are lost on refresh.
- MCP: `check_price` is excluded, and there is no raw-JSON input mode. The tool rate limit is per server process.
- Lighthouse and manual screen-reader testing have not been done.

## Troubleshooting

- **"Request limit has been reached"**: the keyless daily limit; add a key or wait.
- **"Not available with the current data access"**: that retailer needs a key.
- **MCP tool shows "disabled"**: its live schema changed; review it, then update `backend/app/mcp_reviewed.json`.
