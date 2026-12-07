import os
from dataclasses import dataclass, field
from pathlib import Path

_FALSY = {"0", "false", "no", "off"}


def _parse_origins(raw: str | None) -> list[str]:
    if not raw:
        return ["http://localhost:3000"]
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


def _flag(raw: str | None, default: bool) -> bool:
    if raw is None or not raw.strip():
        return default
    return raw.strip().lower() not in _FALSY


def _default_database_url() -> str:
    db_path = Path(__file__).resolve().parent.parent / "db" / "highfive.db"
    return f"sqlite:///{db_path}"


@dataclass(frozen=True)
class Settings:
    env: str = os.getenv("HIGHFIVE_ENV", "dev")
    cors_origins: list[str] = field(
        default_factory=lambda: _parse_origins(os.getenv("HIGHFIVE_CORS_ORIGINS"))
    )
    database_url: str = field(
        default_factory=lambda: os.getenv("DATABASE_URL") or _default_database_url()
    )
    # while the data store is being rebuilt the api serves the catalogue and the
    # existing accounts but refuses anything that would change stored data
    read_only: bool = field(
        default_factory=lambda: _flag(os.getenv("HIGHFIVE_READ_ONLY"), default=True)
    )
    # largest request body the api will read, landmark payloads are a few kb
    max_body_bytes: int = field(
        default_factory=lambda: int(os.getenv("HIGHFIVE_MAX_BODY_BYTES", "65536"))
    )

    @property
    def is_production(self) -> bool:
        return self.env.lower() in {"prod", "production"}


settings = Settings()
