"""Abuse and quota guards for a public deployment.

ponytail: in-memory, so counts are per process and reset on restart. Run one instance;
move to a shared store before running more.
"""

import datetime as dt
import time
from collections import deque

from .config import settings
from .errors import AppError

_clients: dict[str, deque[float]] = {}
_spent: tuple[dt.date, int] = (dt.date.min, 0)


def check_client(address: str) -> None:
    now = time.monotonic()
    if len(_clients) > 10_000:  # bound memory if addresses are being rotated
        _clients.clear()
    hits = _clients.setdefault(address, deque())
    while hits and now - hits[0] > 60:
        hits.popleft()
    if len(hits) >= settings.rate_limit_per_minute:
        raise AppError("busy")
    hits.append(now)


def spend_provider_call() -> None:
    """Count one metered provider call against the daily cap (0 = no cap)."""
    global _spent
    today = dt.datetime.now(dt.UTC).date()
    used = _spent[1] if _spent[0] == today else 0
    if settings.daily_provider_call_limit and used >= settings.daily_provider_call_limit:
        raise AppError("daily_cap")
    _spent = (today, used + 1)


def reset() -> None:
    global _spent
    _clients.clear()
    _spent = (dt.date.min, 0)
