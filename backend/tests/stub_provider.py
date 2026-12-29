"""TEST ONLY. A stand-in for Pricemend (REST + MCP) serving the sanitized fixtures.

Used by pytest and by the Playwright suite so tests spend no provider quota.
Run: uv run uvicorn tests.stub_provider:app --port 8799
"""

import json
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from mcp.server.mcpserver import MCPServer

FIXTURES = Path(__file__).parent / "fixtures/pricemend"


def fixture(name: str) -> dict:
    return json.loads((FIXTURES / f"{name}.json").read_text())


def named(data: dict) -> dict:
    """Give placeholder records a routable ID and a readable, obviously fake name."""
    for key in ("id", "retailer_id", "store"):
        if key in data:
            data[key] = "example_store"
    if "name" in data:
        data["name"] = "Example Store"
    return data


mcp = MCPServer("pricemend-stub")


@mcp.tool()
def coverage() -> str:
    """Return test coverage counts."""
    return json.dumps({"counts": {"retailers": 1}, "note": "stub"})


@mcp.tool()
def find_store(query: str, country: str | None = None) -> str:
    """Find a test store."""
    return json.dumps({"matches": [{"id": "example_store", "name": "Example Store"}]})


@mcp.tool()
def start_return(store: str) -> str:
    """Side-effecting tool that the workbench must never expose."""
    return "should never run"


mcp_app = mcp.streamable_http_app()


@asynccontextmanager
async def lifespan(_: FastAPI):
    async with mcp.session_manager.run():
        yield


app = FastAPI(lifespan=lifespan)


@app.get("/v1/search")
def search(q: str):
    if "nothing" in q:
        return fixture("search_empty")
    data = fixture("search_matches")
    data["matches"] = [{**data["matches"][0], "id": "example_store", "name": "Example Store"}]
    return data


@app.get("/v1/retailers/{retailer_id}")
def retailer(retailer_id: str):
    if retailer_id != "example_store":
        return JSONResponse(fixture("error_404"), 404)
    return named(fixture("retailer_standard"))


@app.get("/v1/eligibility")
def eligibility():
    return named(fixture("eligibility_true"))


@app.post("/v1/price-check")
async def price_check(request: Request):
    body = await request.json()
    dropped = body["current_price"] < body["price_paid"]
    return named(fixture("price_check_adjustment_available" if dropped else "price_check_no_drop"))


app.mount("/", mcp_app)
