"""PolicyPilot's own contract with the frontend. No provider field names are promised here."""

import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Channel = Literal["online", "in_store"]
RETAILER_ID = r"^[a-z0-9_]{1,80}$"


class RetailerMatch(BaseModel):
    id: str
    name: str
    country: str | None


class SearchResult(BaseModel):
    query: str
    matches: list[RetailerMatch]


class Evidence(BaseModel):
    quote: str | None = None
    url: str | None = None
    read_on: str | None = None  # when the provider read the source
    checked_on: str | None = None  # last automated page check; not our retrieval time
    check_status: str | None = None


class PolicyFact(BaseModel):
    label: str
    value: str | None
    # stated | not_provided | no_limit | not_published | not_checked | by_category
    state: str = "stated"
    note: str | None = None
    stated_by_retailer: bool = False
    evidence: Evidence | None = None


class PolicyGroup(BaseModel):
    key: Literal["returns", "fees", "price_adjustment", "conditions"]
    title: str
    facts: list[PolicyFact]


class Category(BaseModel):
    name: str
    days: int | None
    quote: str | None


class Confidence(BaseModel):
    value: str | None
    meaning: str | None


class RetailerDetail(BaseModel):
    id: str
    name: str
    country: str | None
    currency: str | None
    confidence: Confidence
    reviewed_on: str | None
    no_return_deadline: bool
    categories: list[Category]
    has_member_window: bool
    member_terms: str | None
    groups: list[PolicyGroup]
    sources: list[str]
    retrieved_at: dt.datetime


class _Request(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    retailer_id: str = Field(pattern=RETAILER_ID)
    purchase_date: dt.date
    channel: Channel = "online"


class EligibilityRequest(_Request):
    category: str | None = Field(default=None, max_length=80)
    condition: Literal["unopened", "opened", "used"] | None = None


class PriceCheckRequest(_Request):
    price_paid: float = Field(gt=0, le=10_000_000, allow_inf_nan=False)
    current_price: float = Field(ge=0, le=10_000_000, allow_inf_nan=False)
    member: bool = False


class Exclusion(BaseModel):
    name: str
    quote: str | None


class AdjustmentTerms(BaseModel):
    adjusts: bool | None
    window_days: int | None
    deadline: str | None = None
    rules: str | None
    competitor_match: bool | None = None
    exclusions: list[Exclusion]
    conditions: list[str] = []
    evidence: Evidence


class EligibilityResult(BaseModel):
    outcome: Literal["identified", "not_identified", "inconclusive"]
    reason: Literal["within_window", "window_closed", "no_time_limit", "category_needed", "not_determined"]
    retailer_id: str
    retailer_name: str
    purchase_date: str
    channel: str
    category: str | None
    condition: str | None
    deadline: str | None
    days_left: int | None
    window_days: int | None
    facts: list[PolicyFact]
    price_adjustment: AdjustmentTerms | None
    confidence: Confidence
    reviewed_on: str | None
    sources: list[str]
    note: str | None
    retrieved_at: dt.datetime


class ReturnFallback(BaseModel):
    open: bool | None
    deadline: str | None
    window_days: int | None
    deadline_is_earliest: bool | None
    sources: list[str]


class PriceCheckResult(BaseModel):
    outcome: Literal["opportunity", "no_opportunity", "insufficient_information", "inconclusive"]
    route: Literal["adjustment", "return_and_rebuy", "none"]
    reason: str  # provider verdict, or "unrecognised"
    retailer_id: str
    retailer_name: str
    purchase_date: str
    currency: str | None
    price_paid: float
    current_price: float | None
    difference: float | None
    deadline: str | None
    days_left: int | None
    terms: AdjustmentTerms | None
    fallback: ReturnFallback | None
    confidence: Confidence
    retrieved_at: dt.datetime
