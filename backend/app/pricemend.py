"""The only module that knows Pricemend paths and field names (docs/API_INTEGRATION.md section 8).

Required keys are indexed directly so schema drift raises `bad_response` instead of
silently becoming "unknown" or false.
"""

import datetime as dt
import logging
from collections.abc import Callable
from typing import Any, Literal

import httpx

from . import limits
from .config import settings
from .errors import AppError
from .models import (
    AdjustmentTerms,
    Category,
    Confidence,
    EligibilityRequest,
    EligibilityResult,
    Evidence,
    Exclusion,
    PolicyFact,
    PolicyGroup,
    PriceCheckRequest,
    PriceCheckResult,
    RetailerDetail,
    RetailerMatch,
    ReturnFallback,
    SearchResult,
)

log = logging.getLogger("policypilot")
Json = dict[str, Any]
Outcome = Literal["opportunity", "no_opportunity", "insufficient_information", "inconclusive"]
Route = Literal["adjustment", "return_and_rebuy", "none"]

# Definitions returned by GET /v1/coverage. Other values are shown without a definition.
CONFIDENCE_MEANING = {
    "confirmed": "Read from the retailer's own policy page.",
    "statutory": "Set by law, cited to the legislation.",
    "sourced": "From a third-party summary that the provider cites.",
    "unsourced": "Believed correct by the provider, with no source to point at.",
    "unchecked": "Listed by the provider, but the policy page has not been read yet.",
}


async def call(method: str, path: str, **kwargs: Any) -> Json:
    limits.spend_provider_call()
    try:
        async with httpx.AsyncClient(
            base_url=settings.pricemend_base_url,
            headers=settings.auth_headers(),
            timeout=settings.pricemend_timeout_seconds,
        ) as client:
            response = await client.request(method, path, **kwargs)
    except httpx.TimeoutException as exc:
        raise AppError("timeout") from exc
    except httpx.HTTPError as exc:
        raise AppError("provider_unavailable") from exc

    status = response.status_code
    if status != 200:
        log.warning("provider status=%s path=%s", status, path)
        has_key = bool(settings.auth_headers())
        if status in (400, 422):
            raise AppError("invalid_request")
        if status in (401, 403):
            raise AppError("provider_auth" if has_key and status == 401 else "access_limited")
        if status == 404:
            raise AppError("not_found")
        if status == 429:
            raise AppError("rate_limited")
        raise AppError("provider_unavailable")
    try:
        body = response.json()
    except ValueError as exc:
        raise AppError("bad_response") from exc
    if not isinstance(body, dict):
        raise AppError("bad_response")
    return body


def _map[T](fn: Callable[[], T]) -> T:
    try:
        return fn()
    except (KeyError, TypeError, ValueError, AttributeError) as exc:  # includes pydantic errors
        log.warning("provider schema mismatch: %s", type(exc).__name__)
        raise AppError("bad_response") from exc


def _now() -> dt.datetime:
    return dt.datetime.now(dt.UTC)


def _url(value: Any) -> str | None:
    return value if isinstance(value, str) and value.startswith(("https://", "http://")) else None


def _urls(values: Any) -> list[str]:
    return [u for v in values or [] if (u := _url(v))]


def _confidence(value: str | None) -> Confidence:
    return Confidence(value=value, meaning=CONFIDENCE_MEANING.get(value or ""))


def _exclusions(items: list[Json] | None) -> list[Exclusion]:
    return [Exclusion(name=i["name"], quote=i.get("quote")) for i in items or []]


CONDITIONS = {
    "excludes_final_sale": "Final-sale items are excluded.",
    "excludes_prior_discount": "Items already bought at a discount are excluded.",
    "once_per_item": "Only one price adjustment is allowed per item.",
    "excludes_black_friday": "Black Friday purchases or prices are excluded.",
}


def _conditions(source: Json) -> list[str]:
    """Only an explicit true is a condition; false and unknown say nothing."""
    return [text for key, text in CONDITIONS.items() if source.get(key) is True]


def _page(record: Json, covers: str) -> Json:
    pages = (record.get("source_watch") or {}).get("pages") or []
    return next((p for p in pages if p.get("covers") == covers), {})


def _fact(label: str, value: Any, record: Json, field: str, **extra: Any) -> PolicyFact:
    if isinstance(value, bool):
        value = "Yes" if value else "No"
    elif value is not None:
        value = str(value)
    extra.setdefault("state", "stated" if value not in (None, "") else "not_provided")
    stated = field in (record.get("stated_by_retailer") or [])
    return PolicyFact(label=label, value=value or None, stated_by_retailer=stated, **extra)


def _window_fact(d: Json) -> PolicyFact:
    page = _page(d, "return_policy")
    sources = _urls(d.get("sources"))
    evidence = Evidence(
        quote=d.get("quote"),
        url=_url(page.get("url")) or (sources[0] if sources else None),
        read_on=d.get("reviewed"),
        checked_on=page.get("last_checked"),
        check_status=page.get("status"),
    )
    days = d["window_days"]
    anchor = d.get("window_anchor")
    state, value, note = "stated", None, None
    if d["no_deadline"] and not d.get("category_windows"):
        state, value = "no_limit", "No time limit stated"
    elif days is not None:
        value = f"{days} days"
        note = f"Counted from the date {anchor}." if anchor else None
    elif d.get("category_windows"):
        state, value = "by_category", "Varies by category"
    elif d.get("confidence") == "unchecked":
        state = "not_checked"
    elif d.get("confidence") == "no_window_published":
        state = "not_published"
    else:
        state = "not_provided"
    return _fact("Return window", value, d, "window_days", state=state, note=note, evidence=evidence)


def _terms(d: Json) -> AdjustmentTerms:
    """Adjustment terms from a retailer record."""
    page = _page(d, "price_adjustment")
    return AdjustmentTerms(
        adjusts=None if d.get("remedy") is None else d["remedy"] == "adjust",
        window_days=d.get("price_adjustment_days"),
        rules=d.get("price_adjustment_rules"),
        competitor_match=d.get("competitor_match"),
        exclusions=_exclusions(d.get("price_adjustment_excludes")),
        conditions=_conditions(d),
        evidence=Evidence(
            quote=d.get("price_adjustment_quote"),
            url=_url(d.get("price_adjustment_url")),
            read_on=d.get("price_adjustment_read_on"),
            checked_on=page.get("last_checked"),
            check_status=page.get("status"),
        ),
    )


def _category_facts(d: Json) -> list[PolicyFact]:
    return [
        PolicyFact(
            label=f"Return window: {c['name']}",
            value=None if c.get("days") is None else f"{c['days']} days",
            state="stated" if c.get("days") is not None else "not_provided",
            note=f"Applies to {c['name']} only.",
            evidence=Evidence(quote=c.get("quote"), read_on=d.get("reviewed")),
        )
        for c in d.get("category_windows") or []
    ]


def _holiday_facts(holiday: Json) -> list[PolicyFact]:
    """Holiday terms only when the provider actually read some; never a placeholder date."""
    status = holiday.get("status")
    start, end = holiday.get("purchase_from"), holiday.get("purchase_to")
    extended = holiday.get("extended_deadline")
    evidence = Evidence(url=_url(holiday.get("source_url")), read_on=holiday.get("read_on"))
    if status == "unreadable":
        value, state = None, "not_checked"
    elif status == "extended" and start and end:
        value, state = f"Special terms for purchases from {start} to {end}", "stated"
    elif status == "extended" and extended:
        value, state = "Special holiday terms apply", "stated"
    else:
        return []
    return [
        PolicyFact(
            label="Holiday return terms",
            value=value,
            state=state,
            note=f"Extended deadline: {extended}." if extended and state == "stated" else None,
            evidence=evidence,
        )
    ]


def map_retailer(d: Json) -> RetailerDetail:
    terms = _terms(d)
    adj = terms.evidence
    member_days = d.get("member_window_days")
    returns = [_window_fact(d), *_category_facts(d)]
    if member_days is not None:
        returns.append(_fact("Member return window", f"{member_days} days", d, "member_window_days"))

    returns += _holiday_facts(d.get("holiday_extension") or {})

    fees = [
        _fact("Restocking fee", d.get("restocking_fee"), d, "restocking_fee"),
        _fact("Return shipping fee", d.get("return_shipping_fee"), d, "return_shipping_fee"),
        _fact("Fee notes", d.get("fee_notes"), d, "fee_notes"),
    ]
    window = None if terms.window_days is None else f"{terms.window_days} days"
    adjustment = [
        _fact(
            "Refunds its own price drops",
            terms.adjusts,
            d,
            "remedy",
            evidence=adj,
        ),
        _fact("Price-adjustment window", window, d, "price_adjustment_days"),
        _fact("Matching rules", terms.rules, d, "price_adjustment_rules"),
        _fact("Competitor price match", terms.competitor_match, d, "competitor_match"),
        *[PolicyFact(label="Condition", value=c, evidence=adj) for c in terms.conditions],
        *[
            PolicyFact(
                label=f"Excluded: {e.name}",
                value="Not eligible",
                evidence=Evidence(quote=e.quote, url=adj.url),
            )
            for e in terms.exclusions
        ],
    ]
    conditions = [
        _fact("Receipt rule", d.get("receipt_rule"), d, "receipt_rule"),
        _fact("Opened items", d.get("opened_condition"), d, "opened_condition"),
        _fact("Online and in store", d.get("online_vs_instore"), d, "online_vs_instore"),
        _fact("Member terms", d.get("member_tier"), d, "member_tier"),
    ]
    return RetailerDetail(
        id=d["id"],
        name=d["name"],
        country=d.get("country"),
        currency=d.get("currency"),
        confidence=_confidence(d.get("confidence")),
        reviewed_on=d.get("reviewed"),
        no_return_deadline=d["no_deadline"] and not d.get("category_windows"),
        categories=[
            Category(name=c["name"], days=c.get("days"), quote=c.get("quote"))
            for c in d.get("category_windows") or []
        ],
        has_member_window=member_days is not None or bool(d.get("member_tier")),
        member_terms=d.get("member_tier"),
        groups=[
            PolicyGroup(key="returns", title="Return policies", facts=returns),
            PolicyGroup(key="fees", title="Fees and charges", facts=fees),
            PolicyGroup(key="price_adjustment", title="Price-adjustment policies", facts=adjustment),
            PolicyGroup(key="conditions", title="Conditions and exceptions", facts=conditions),
        ],
        sources=_urls(d.get("sources")),
        retrieved_at=_now(),
    )


async def search(query: str, country: str | None) -> SearchResult:
    params = {"q": query} | ({"country": country} if country else {})
    d = await call("GET", "/v1/search", params=params)
    return _map(
        lambda: SearchResult(
            query=query,
            matches=[
                RetailerMatch(id=m["id"], name=m["name"], country=m.get("country")) for m in d["matches"]
            ],
        )
    )


async def _record(retailer_id: str) -> Json:
    # Without categories=true the category table is left out of the record.
    return await call("GET", f"/v1/retailers/{retailer_id}", params={"categories": "true"})


async def retailer(retailer_id: str) -> RetailerDetail:
    d = await _record(retailer_id)
    return _map(lambda: map_retailer(d))


def map_eligibility(d: Json, record: Json, req: EligibilityRequest) -> EligibilityResult:
    eligible = d["eligible"]
    deadline, days_left, window = d["deadline"], d["days_left"], d["window_days"]
    # Provider inconsistency: for no-deadline retailers this endpoint reports the
    # price-adjustment window as the return window. Only a category's own stated days are real.
    chosen = next((c for c in record.get("category_windows") or [] if c["name"] == req.category), None)
    unlimited = record["no_deadline"] and (chosen is None or chosen.get("days") is None)
    outcome: Literal["identified", "not_identified", "inconclusive"]
    reason: Literal["within_window", "window_closed", "no_time_limit", "category_needed", "not_determined"]
    # The provider also says so itself when the date it sends is the price-adjustment one.
    borrowed = d.get("window_source") == "price_adjustment"
    if unlimited or borrowed:
        deadline = days_left = window = None
    if unlimited:
        # With category rules on record, "no general deadline" does not mean "no limit".
        outcome = "inconclusive"
        if not record.get("category_windows"):
            reason = "no_time_limit"
        else:
            reason = "category_needed" if chosen is None else "not_determined"
    elif borrowed:
        outcome, reason = "inconclusive", "not_determined"
    elif eligible is True and d.get("applies") is not False:
        outcome, reason = "identified", "within_window"
    elif eligible is False and d.get("applies") is not False:
        outcome, reason = "not_identified", "window_closed" if d.get("expired") else "not_determined"
    else:
        outcome, reason = "inconclusive", "not_determined"

    fees = d.get("fees") or {}
    facts = [
        _fact(label, value, record, field)
        for label, value, field in (
            ("Restocking fee", fees.get("restocking_fee"), "restocking_fee"),
            ("Return shipping fee", fees.get("return_shipping_fee"), "return_shipping_fee"),
            ("Fee notes", fees.get("fee_notes"), "fee_notes"),
            ("Receipt rule", d.get("receipt_rule"), "receipt_rule"),
            ("Opened items", d.get("opened_condition"), "opened_condition"),
            ("Online and in store", d.get("online_vs_instore"), "online_vs_instore"),
        )
    ]
    window_fact = _window_fact(record)
    category = next((f for f in _category_facts(record) if f.label.endswith(f": {req.category}")), None)
    facts.insert(0, category or window_fact)

    season = d.get("season")
    if season and d.get("window_source") == "season" and not unlimited:
        window = None  # the standard day count does not describe a seasonal deadline
        # Quote the season only when it is what set the deadline, so the two dates can't disagree.
        if season.get("claim_by") and season["claim_by"] == deadline:
            until = dt.date.fromisoformat(deadline)
            facts.insert(
                0,
                PolicyFact(
                    label="Seasonal return terms",
                    value=f"Returns for this purchase are accepted through {until.day} {until:%B %Y}.",
                    evidence=Evidence(quote=season.get("quote"), url=_url(season.get("source"))),
                ),
            )

    pa = d.get("price_adjustment")
    terms = None
    if pa:
        terms = _terms(record).model_copy(
            update={
                "adjusts": pa["adjusts"],
                "window_days": pa.get("window_days"),
                "deadline": pa.get("deadline"),
                "rules": pa.get("matching_rules"),
                "competitor_match": pa.get("competitor_match"),
                "exclusions": _exclusions(pa.get("exclusions")),
            }
        )
    source = d.get("source") or {}
    return EligibilityResult(
        outcome=outcome,
        reason=reason,
        retailer_id=req.retailer_id,
        retailer_name=d["name"],
        purchase_date=req.purchase_date.isoformat(),
        channel=req.channel,
        category=req.category,
        condition=req.condition,
        deadline=deadline,
        days_left=days_left,
        window_days=window,
        facts=facts,
        price_adjustment=terms,
        confidence=_confidence(source.get("confidence")),
        reviewed_on=source.get("reviewed"),
        sources=_urls(source.get("sources")),
        note=d.get("note"),
        retrieved_at=_now(),
    )


async def eligibility(req: EligibilityRequest) -> EligibilityResult:
    params: dict[str, str] = {
        "store": req.retailer_id,
        "purchase_date": req.purchase_date.isoformat(),
        "channel": req.channel,
    }
    if req.category:
        params["item_category"] = req.category
    if req.condition:
        params["condition"] = req.condition
    d = await call("GET", "/v1/eligibility", params=params)
    record = await _record(req.retailer_id)
    return _map(lambda: map_eligibility(d, record, req))


VERDICTS: dict[str, tuple[Outcome, Route]] = {
    "adjustment_available": ("opportunity", "adjustment"),
    "return_and_rebuy": ("opportunity", "return_and_rebuy"),
    "adjustment_window_closed": ("no_opportunity", "none"),
    # Observed live, absent from the docs: the retailer refunds drops but publishes no window.
    "adjustment_window_unstated": ("opportunity", "adjustment"),
    "no_drop": ("no_opportunity", "none"),
    "no_route": ("no_opportunity", "none"),
    "price_unknown": ("insufficient_information", "none"),
}


def map_price_check(d: Json, req: PriceCheckRequest) -> PriceCheckResult:
    verdict = d["verdict"]
    outcome, route = VERDICTS.get(verdict, ("inconclusive", "none"))
    pa = d.get("price_adjustment")
    terms = None
    if pa:
        terms = AdjustmentTerms(
            adjusts=None if pa.get("remedy") is None else pa["remedy"] == "adjust",
            window_days=pa.get("adjustment_window_days"),
            rules=pa.get("rules"),
            exclusions=_exclusions(pa.get("exclusions")),
            conditions=_conditions(pa),
            evidence=Evidence(quote=pa.get("quote"), url=_url(pa.get("source")), read_on=pa.get("read_on")),
        )
    fb = d.get("fallback")
    fallback = fb and ReturnFallback(
        open=fb.get("open"),
        deadline=fb.get("return_deadline"),
        window_days=fb.get("return_window_days"),
        deadline_is_earliest=fb.get("deadline_is_earliest"),
        sources=_urls(fb.get("sources")),
    )
    actionable = outcome == "opportunity"
    return PriceCheckResult(
        outcome=outcome,
        route=route,
        reason=verdict if verdict in VERDICTS else "unrecognised",
        retailer_id=req.retailer_id,
        retailer_name=d["name"],
        purchase_date=req.purchase_date.isoformat(),
        currency=d.get("currency"),
        price_paid=d["price_paid"],
        current_price=d["current_price"],
        difference=d["difference"],
        deadline=d["claim_deadline"] if actionable else None,
        days_left=d["days_left"] if actionable else None,
        terms=terms,
        fallback=fallback,
        confidence=_confidence(d.get("confidence")),
        retrieved_at=_now(),
    )


async def price_check(req: PriceCheckRequest) -> PriceCheckResult:
    body = {
        "retailer_id": req.retailer_id,
        "price_paid": req.price_paid,
        "purchase_date": req.purchase_date.isoformat(),
        "current_price": req.current_price,
        "channel": req.channel,
        "member": req.member,
    }
    d = await call("POST", "/v1/price-check", json=body)
    result = _map(lambda: map_price_check(d, req))
    if result.route == "return_and_rebuy":
        # Same inconsistency guard as eligibility: don't show a return deadline where there is none.
        record = await _record(req.retailer_id)
        if _map(lambda: record["no_deadline"]):
            result.deadline = result.days_left = None
            if result.fallback:
                result.fallback.deadline = result.fallback.window_days = None
    return result
