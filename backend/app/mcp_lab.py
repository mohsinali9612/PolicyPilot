"""Server-side MCP access. Only tools in mcp_reviewed.json can run, and only while their live
input schema still matches what was reviewed. The provider's readOnlyHint is ignored: it is set
on every tool, including ones that start returns and prepare claims."""

import asyncio
import json
import logging
import time
from collections import deque
from pathlib import Path
from typing import Any

import httpx2
from jsonschema import Draft202012Validator
from mcp import Client
from mcp.types import TextContent

from . import limits
from .config import settings
from .errors import AppError

log = logging.getLogger("policypilot")
REVIEWED: dict[str, dict] = json.loads((Path(__file__).parent / "mcp_reviewed.json").read_text())
MAX_ARGUMENT_BYTES = 2000
MAX_CALLS_PER_MINUTE = 10
LISTING_TTL_SECONDS = 300
_listing: tuple[float, dict] | None = None
# ponytail: one process-wide limiter (V1 has no sessions); key it by client if this is ever public.
_recent: deque[float] = deque()


class _Bearer(httpx2.Auth):
    def auth_flow(self, request):
        request.headers.update(settings.auth_headers())
        yield request


def _client() -> Client:
    auth = _Bearer() if settings.auth_headers() else None
    return Client(settings.mcp_server_url, read_timeout_seconds=settings.pricemend_timeout_seconds, auth=auth)


async def _with_client(action):
    try:
        async with asyncio.timeout(settings.pricemend_timeout_seconds + 5):
            async with _client() as client:
                return await action(client)
    except AppError:
        raise
    except TimeoutError as exc:
        raise AppError("timeout") from exc
    except Exception as exc:  # the SDK raises several types, sometimes wrapped in groups
        log.warning("mcp failure: %s", type(exc).__name__)
        raise AppError("provider_unavailable") from exc


async def _discover(client: Client) -> list[Any]:
    tools, cursor = [], None
    for _ in range(10):
        page = await client.list_tools(cursor=cursor)
        tools += page.tools
        cursor = page.next_cursor
        if not cursor:
            break
    return tools


def _matches_review(name: str, schema: dict) -> bool:
    def shape(s: dict) -> tuple:
        props = {
            k: {a: b for a, b in v.items() if a not in ("description", "title")}
            for k, v in s.get("properties", {}).items()
        }
        return s.get("type"), props, sorted(s.get("required", []))

    return shape(schema) == shape(REVIEWED[name])


def _gate() -> None:
    """Every trip to the provider's MCP server passes here."""
    now = time.monotonic()
    while _recent and now - _recent[0] > 60:
        _recent.popleft()
    if len(_recent) >= MAX_CALLS_PER_MINUTE:
        raise AppError("busy")
    limits.spend_provider_call()  # MCP calls use the same provider account
    _recent.append(now)


async def list_tools() -> dict:
    global _listing
    if _listing and time.monotonic() - _listing[0] < LISTING_TTL_SECONDS:
        return _listing[1]
    _gate()
    tools = await _with_client(_discover)
    allowed = [
        {
            "name": t.name,
            "title": getattr(t.annotations, "title", None) or t.name,
            "description": t.description or "",
            "input_schema": t.input_schema,
            "available": _matches_review(t.name, t.input_schema),
        }
        for t in tools
        if t.name in REVIEWED
    ]
    result = {"tools": allowed, "discovered_count": len(tools), "excluded_count": len(tools) - len(allowed)}
    _listing = (time.monotonic(), result)
    return result


def _validate(schema: dict, arguments: dict) -> None:
    if len(json.dumps(arguments)) > MAX_ARGUMENT_BYTES:
        raise AppError("invalid_request")
    errors = Draft202012Validator({**schema, "additionalProperties": False}).iter_errors(arguments)
    fields = sorted({str(e.path[0]) if e.path else "arguments" for e in errors})
    if fields:
        raise AppError("invalid_request", fields)


async def execute(name: str, arguments: dict) -> dict:
    if name not in REVIEWED:
        raise AppError("tool_blocked")
    # Fail bad input before touching the network; live schema is re-checked below.
    _validate(REVIEWED[name], arguments)
    _gate()

    async def run(client: Client) -> dict:
        tool = next((t for t in await _discover(client) if t.name == name), None)
        if tool is None or not _matches_review(name, tool.input_schema):
            raise AppError("tool_unknown_schema")
        _validate(tool.input_schema, arguments)
        started = time.monotonic()
        result = await client.call_tool(name, arguments)
        text = "\n".join(c.text for c in result.content if isinstance(c, TextContent))
        structured = result.structured_content
        if structured is None:
            try:
                structured = json.loads(text)
            except ValueError:
                pass
        return {
            "tool": name,
            "is_error": bool(result.is_error),
            "duration_ms": round((time.monotonic() - started) * 1000),
            # Tool error text can carry validator internals; don't forward it.
            "text": "The tool reported an error." if result.is_error else text,
            "structured": None if result.is_error else structured,
        }

    return await _with_client(run)
