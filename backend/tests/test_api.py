import copy
import json

import httpx
import pytest
import respx
from fastapi.testclient import TestClient

from app import limits, mcp_lab
from app.config import settings
from app.main import app, serve_site
from tests.stub_provider import fixture

client = TestClient(app)
BASE = "https://pricemend.com"
ELIGIBILITY = {"retailer_id": "shop", "purchase_date": "2026-12-20"}
PRICE = {**ELIGIBILITY, "price_paid": 100, "current_price": 80}


@pytest.fixture(autouse=True)
def isolated(monkeypatch):
    monkeypatch.setattr(settings, "pricemend_base_url", BASE)
    monkeypatch.setattr(settings, "pricemend_api_key", type(settings.pricemend_api_key)(""))
    mcp_lab._recent.clear()
    limits.reset()
    monkeypatch.setattr(settings, "rate_limit_per_minute", 1000)
    monkeypatch.setattr(settings, "daily_provider_call_limit", 0)


@pytest.fixture
def api():
    with respx.mock(base_url=BASE, assert_all_called=False) as mock:
        yield mock


def assess(api, name, record="retailer_standard", body=ELIGIBILITY):
    api.get("/v1/eligibility").respond(json=fixture(name))
    api.get("/v1/retailers/shop").respond(json=fixture(record))
    return client.post("/api/v1/eligibility/assess", json=body).json()


@pytest.mark.parametrize(
    "name,outcome",
    [
        ("eligibility_true", "identified"),
        ("eligibility_false", "not_identified"),
        ("eligibility_null", "inconclusive"),
    ],
)
def test_eligibility_outcomes(api, name, outcome):
    result = assess(api, name)
    assert result["outcome"] == outcome
    assert api.calls[0].request.url.params["store"] == "shop"


def test_no_deadline_retailer_shows_no_return_deadline(api):
    """The provider reports the 10-day price-adjustment window as the return window."""
    assert fixture("eligibility_no_deadline_retailer")["deadline"]
    result = assess(api, "eligibility_no_deadline_retailer", "retailer_no_deadline")
    assert (result["outcome"], result["reason"]) == ("inconclusive", "no_time_limit")
    assert result["deadline"] is result["days_left"] is result["window_days"] is None


def test_category_window_survives_for_no_deadline_retailer(api):
    name = fixture("retailer_category_windows")["category_windows"][0]["name"]
    result = assess(api, "eligibility_true", "retailer_category_windows", {**ELIGIBILITY, "category": name})
    assert result["deadline"] and result["outcome"] == "identified"
    assert api.calls[0].request.url.params["item_category"] == name


def test_seasonal_deadline_is_not_labelled_with_the_standard_window(api):
    result = assess(api, "eligibility_season")
    assert result["deadline"] and result["window_days"] is None
    assert result["facts"][0]["label"] == "Seasonal return terms"
    assert "15 January 2027" in result["facts"][0]["value"]
    assert result["facts"][0]["evidence"]["quote"]
    assert api.calls[1].request.url.params["categories"] == "true"


def test_retailer_mapping_preserves_null_and_evidence(api):
    api.get("/v1/retailers/shop").respond(json=fixture("retailer_standard"))
    body = client.get("/api/v1/retailers/shop").json()
    facts = {f["label"]: f for g in body["groups"] for f in g["facts"]}
    assert facts["Restocking fee"]["value"] is None
    assert facts["Restocking fee"]["state"] == "not_provided"
    assert facts["Return window"]["evidence"]["quote"]
    assert facts["Return window"]["evidence"]["checked_on"] == "2026-12-24"


@pytest.mark.parametrize(
    "name,outcome,route",
    [
        ("price_check_adjustment_available", "opportunity", "adjustment"),
        ("price_check_window_unstated", "opportunity", "adjustment"),
        ("price_check_return_and_rebuy", "opportunity", "return_and_rebuy"),
        ("price_check_no_drop", "no_opportunity", "none"),
        ("price_check_no_route", "no_opportunity", "none"),
        ("price_check_price_unknown", "insufficient_information", "none"),
    ],
)
def test_price_verdicts(api, name, outcome, route):
    api.post("/v1/price-check").respond(json=fixture(name))
    api.get("/v1/retailers/shop").respond(json=fixture("retailer_standard"))
    result = client.post("/api/v1/price-adjustment/assess", json=PRICE).json()
    assert (result["outcome"], result["route"]) == (outcome, route)
    assert json.loads(api.calls[0].request.content)["current_price"] == 80


def test_unknown_verdict_is_inconclusive(api):
    data = {**copy.deepcopy(fixture("price_check_no_drop")), "verdict": "brand_new"}
    api.post("/v1/price-check").respond(json=data)
    result = client.post("/api/v1/price-adjustment/assess", json=PRICE).json()
    assert (result["outcome"], result["reason"]) == ("inconclusive", "unrecognised")


@pytest.mark.parametrize(
    "status,code",
    [
        (400, "invalid_request"),
        (401, "access_limited"),
        (403, "access_limited"),
        (404, "not_found"),
        (422, "invalid_request"),
        (429, "rate_limited"),
        (503, "provider_unavailable"),
    ],
)
def test_provider_errors_are_not_assessments(api, status, code):
    api.get("/v1/eligibility").respond(status, json={"detail": "secret provider wording"})
    response = client.post("/api/v1/eligibility/assess", json=ELIGIBILITY)
    assert response.json()["error"]["code"] == code
    assert "secret provider wording" not in response.text
    assert "outcome" not in response.text


@pytest.mark.parametrize(
    "effect,code", [(httpx.ReadTimeout("x"), "timeout"), (httpx.ConnectError("x"), "provider_unavailable")]
)
def test_transport_errors(api, effect, code):
    api.get("/v1/search").mock(side_effect=effect)
    assert client.get("/api/v1/retailers/search?q=a").json()["error"]["code"] == code


@pytest.mark.parametrize("kwargs", [{"text": "<html>"}, {"json": {"unexpected": True}}, {"json": []}])
def test_bad_payloads(api, kwargs):
    api.get("/v1/search").respond(200, **kwargs)
    assert client.get("/api/v1/retailers/search?q=a").json()["error"]["code"] == "bad_response"


@pytest.mark.parametrize(
    "body",
    [
        {},
        {**ELIGIBILITY, "retailer_id": "../x"},
        {**ELIGIBILITY, "purchase_date": "2999-01-01"},
        {**ELIGIBILITY, "extra": 1},
        {**ELIGIBILITY, "channel": "phone"},
    ],
)
def test_input_validation_spends_no_provider_call(api, body):
    assert client.post("/api/v1/eligibility/assess", json=body).status_code == 400
    assert not api.calls


def test_key_is_sent_but_never_returned(api, monkeypatch, caplog):
    monkeypatch.setattr(settings, "pricemend_api_key", type(settings.pricemend_api_key)("pm_live_SECRET"))
    api.get("/v1/search").respond(401, json={"detail": "pm_live_SECRET is wrong"})
    response = client.get("/api/v1/retailers/search?q=a")
    assert api.calls[0].request.headers["authorization"] == "Bearer pm_live_SECRET"
    assert response.json()["error"]["code"] == "provider_auth"
    assert "SECRET" not in response.text and "SECRET" not in caplog.text


@pytest.mark.parametrize("name", ["start_return", "prepare_claim", "parse_receipt", "check_price", "nope"])
def test_mcp_blocks_unreviewed_tools(name):
    response = client.post(f"/api/v1/developer/mcp/tools/{name}/execute", json={"arguments": {}})
    assert response.json()["error"]["code"] == "tool_blocked"


@pytest.mark.parametrize("arguments", [{}, {"query": 5}, {"query": "a", "evil": "x"}, {"query": "a" * 5000}])
def test_mcp_validates_arguments(arguments):
    response = client.post("/api/v1/developer/mcp/tools/find_store/execute", json={"arguments": arguments})
    assert response.json()["error"]["code"] == "invalid_request"


def test_mcp_schema_drift_disables_a_tool():
    changed = copy.deepcopy(mcp_lab.REVIEWED["find_store"])
    assert mcp_lab._matches_review("find_store", changed)
    changed["properties"]["upload"] = {"type": "string"}
    assert not mcp_lab._matches_review("find_store", changed)


def test_per_client_rate_limit(api, monkeypatch):
    monkeypatch.setattr(settings, "rate_limit_per_minute", 2)
    api.get("/v1/search").respond(json=fixture("search_empty"))
    codes = [client.get("/api/v1/retailers/search?q=a").status_code for _ in range(3)]
    assert codes == [200, 200, 429]
    assert len(api.calls) == 2
    assert client.get("/health").status_code == 200


def test_daily_cap_stops_provider_calls(api, monkeypatch):
    """Eligibility costs two provider calls; the cap counts calls, not requests."""
    monkeypatch.setattr(settings, "daily_provider_call_limit", 1)
    api.get("/v1/eligibility").respond(json=fixture("eligibility_true"))
    record = api.get("/v1/retailers/shop").respond(json=fixture("retailer_standard"))
    response = client.post("/api/v1/eligibility/assess", json=ELIGIBILITY)
    assert response.json()["error"]["code"] == "daily_cap"
    assert not record.called


def test_oversized_body_is_refused(api):
    response = client.post("/api/v1/eligibility/assess", content=b"x" * 20_000)
    assert response.status_code == 400 and not api.calls


def test_site_fallback_does_not_leak_files(tmp_path):
    from fastapi import FastAPI

    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("<html>app</html>")
    (tmp_path / "assets/a.js").write_text("js")
    site = FastAPI()
    serve_site(site, str(tmp_path))
    c = TestClient(site)
    assert c.get("/retailers/x").text == "<html>app</html>"
    assert c.get("/assets/a.js").text == "js"
    assert c.get("/api/nope").status_code == 404
    for path in ("/assets/%2e%2e/%2e%2e/etc/passwd", "/%2e%2e/etc/passwd"):
        assert "root:" not in c.get(path).text
