"""Stable error codes. Messages are ours: provider wording is never forwarded."""

MESSAGES = {
    "invalid_request": (400, "Some of these details could not be accepted. Check them and try again."),
    "access_limited": (
        403,
        "This retailer is not available with the current data access. Without a provider key only example "
        "retailers can be read.",
    ),
    "not_found": (404, "That retailer was not found."),
    "rate_limited": (429, "The data provider's request limit has been reached. Try again later."),
    "provider_auth": (502, "The data provider rejected this application's configuration."),
    "provider_unavailable": (502, "The data provider is temporarily unavailable."),
    "timeout": (504, "The data provider took too long to respond."),
    "bad_response": (502, "The data provider returned a response PolicyPilot could not read."),
    "tool_blocked": (403, "That tool is not available in this workbench."),
    "tool_unknown_schema": (409, "That tool's input schema has changed since review, so it is disabled."),
    "busy": (429, "Too many requests. Wait a moment and try again."),
    "daily_cap": (429, "This demo has reached its daily request limit. Try again tomorrow."),
    "internal": (500, "Something went wrong."),
}


class AppError(Exception):
    def __init__(self, code: str, fields: list[str] | None = None):
        super().__init__(code)
        self.code = code
        self.status, self.message = MESSAGES[code]
        self.fields = fields or []
