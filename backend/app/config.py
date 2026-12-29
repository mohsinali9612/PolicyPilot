from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    # backend/.env or the repository root .env; real environment variables win.
    model_config = SettingsConfigDict(env_file=(ROOT / ".env", ROOT / "backend/.env"), extra="ignore")

    app_env: str = "development"
    pricemend_base_url: str = "https://pricemend.com"
    pricemend_api_key: SecretStr = SecretStr("")
    pricemend_auth_header: str = "Authorization"  # or X-API-Key
    pricemend_timeout_seconds: float = 15
    mcp_server_url: str = "https://pricemend.com/mcp"
    cors_origins: str = "http://localhost:5173"
    rate_limit_per_minute: int = 30  # per client address, API routes only
    daily_provider_call_limit: int = 0  # 0 = no cap; set it for any public deployment
    static_dir: str = ""  # built frontend to serve from this process

    def auth_headers(self) -> dict[str, str]:
        key = self.pricemend_api_key.get_secret_value()
        if not key:
            return {}
        if self.pricemend_auth_header.lower() == "x-api-key":
            return {"X-API-Key": key}
        return {"Authorization": f"Bearer {key}"}


settings = Settings()
