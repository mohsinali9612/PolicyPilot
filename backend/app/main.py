import datetime as dt
import logging
import uuid
from pathlib import Path as FilePath
from typing import Any

from fastapi import FastAPI, Path, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict

from . import limits, mcp_lab, pricemend
from .config import settings
from .errors import AppError
from .models import (
    RETAILER_ID,
    EligibilityRequest,
    EligibilityResult,
    PriceCheckRequest,
    PriceCheckResult,
    RetailerDetail,
    SearchResult,
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("policypilot")
# httpx logs full URLs, which include user search text and purchase dates.
for noisy in ("httpx", "httpx2", "mcp"):
    logging.getLogger(noisy).setLevel(logging.WARNING)
logging.getLogger("uvicorn.access").disabled = True  # access lines include ?q=<what the user typed>

DEV = settings.app_env == "development"
app = FastAPI(
    title="PolicyPilot API", docs_url="/docs" if DEV else None, openapi_url="/openapi.json" if DEV else None
)
MAX_BODY_BYTES = 10_000
SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
}
# Only for the built site; the development API docs load assets from a CDN.
CSP = "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"


def _error(request: Request, exc: AppError) -> JSONResponse:
    cid = getattr(request.state, "correlation_id", "")
    body = {"code": exc.code, "message": exc.message, "correlation_id": cid, "fields": exc.fields}
    return JSONResponse({"error": body}, status_code=exc.status, headers={"X-Correlation-ID": cid})


@app.middleware("http")
async def correlate(request: Request, call_next):
    request.state.correlation_id = cid = uuid.uuid4().hex[:12]
    try:
        if request.url.path.startswith("/api/"):
            # The limit trusts Content-Length, so refuse any body that doesn't declare one.
            # ponytail: assumes the host's proxy forwards Content-Length; count bytes if one doesn't.
            chunked = "transfer-encoding" in request.headers
            if chunked or (request.method == "POST" and "content-length" not in request.headers):
                return _error(request, AppError("invalid_request", ["body_framing"]))
            length = request.headers.get("content-length", "0")
            if not length.isdigit() or int(length) > MAX_BODY_BYTES:
                return _error(request, AppError("invalid_request"))
            limits.check_client(request.client.host if request.client else "unknown")
        response = await call_next(request)
    except AppError as exc:  # raised here, outside the route's exception handlers
        return _error(request, exc)
    except Exception as exc:
        log.error("unhandled cid=%s type=%s", cid, type(exc).__name__)
        return _error(request, AppError("internal"))
    response.headers["X-Correlation-ID"] = cid
    response.headers.update(SECURITY_HEADERS)
    if settings.static_dir:
        response.headers["Content-Security-Policy"] = CSP
    if response.status_code >= 400:
        log.info("cid=%s status=%s path=%s", cid, response.status_code, request.url.path)
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    expose_headers=["X-Correlation-ID"],
)


@app.exception_handler(AppError)
async def app_error(request: Request, exc: AppError):
    return _error(request, exc)


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    fields = sorted({str(e["loc"][-1]) for e in exc.errors()})
    return _error(request, AppError("invalid_request", fields))


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/v1/retailers/search")
async def search(
    q: str = Query(min_length=1, max_length=100),
    country: str | None = Query(None, pattern=r"^[A-Za-z]{2}$"),
) -> SearchResult:
    if not q.strip():
        raise AppError("invalid_request", ["q"])
    return await pricemend.search(q.strip(), country)


@app.get("/api/v1/retailers/{retailer_id}")
async def retailer(retailer_id: str = Path(pattern=RETAILER_ID)) -> RetailerDetail:
    return await pricemend.retailer(retailer_id)


def _not_future(date: dt.date) -> None:
    # A day of slack for shoppers ahead of the server's timezone.
    if date > dt.date.today() + dt.timedelta(days=1):
        raise AppError("invalid_request", ["purchase_date"])


@app.post("/api/v1/eligibility/assess")
async def assess_eligibility(body: EligibilityRequest) -> EligibilityResult:
    _not_future(body.purchase_date)
    return await pricemend.eligibility(body)


@app.post("/api/v1/price-adjustment/assess")
async def assess_price(body: PriceCheckRequest) -> PriceCheckResult:
    _not_future(body.purchase_date)
    return await pricemend.price_check(body)


class ExecuteBody(BaseModel):
    model_config = ConfigDict(extra="forbid")

    arguments: dict[str, Any]


@app.get("/api/v1/developer/mcp/tools")
async def mcp_tools() -> dict:
    return await mcp_lab.list_tools()


@app.post("/api/v1/developer/mcp/tools/{tool_name}/execute")
async def mcp_execute(body: ExecuteBody, tool_name: str = Path(pattern=r"^[a-z_]{1,60}$")) -> dict:
    return await mcp_lab.execute(tool_name, body.arguments)


def serve_site(api: FastAPI, directory: str) -> None:
    """Serve the built frontend, falling back to index.html for client-side routes.

    Only /assets maps request paths to files, so the fallback can't be used to read others.
    """
    site = FilePath(directory)
    api.mount("/assets", StaticFiles(directory=site / "assets"), name="assets")

    @api.get("/{path:path}", include_in_schema=False)
    def page(path: str):
        if path == "api" or path.startswith("api/"):
            return JSONResponse({"error": {"code": "not_found", "message": "Not found."}}, 404)
        return FileResponse(site / "index.html", headers={"Cache-Control": "no-cache"})


if settings.static_dir:
    serve_site(app, settings.static_dir)
