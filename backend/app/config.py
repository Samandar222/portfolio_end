import os
from functools import lru_cache
from dotenv import load_dotenv

# .env faylni yuklash
load_dotenv()


def _normalize_db_url(url: str) -> str:
    # Render (va boshqa ba'zi provayderlar) DATABASE_URL ni "postgres://" bilan
    # beradi, lekin SQLAlchemy 2.0 + psycopg2 faqat "postgresql://" ni tan oladi.
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


class Settings:
    """Application settings, loaded from environment variables (.env)."""

    database_url: str = _normalize_db_url(
        os.getenv("DATABASE_URL", "sqlite:///./portfolio.db")
    )

    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ]

    admin_api_key: str = os.getenv("ADMIN_API_KEY", "change-me-please")

    telegram_bot_token: str = os.getenv("TELEGRAM_BOT_TOKEN", "")
    telegram_chat_id: str = os.getenv("TELEGRAM_CHAT_ID", "")

    app_name: str = "Samandar Safaraliyev — Portfolio API"


@lru_cache
def get_settings() -> Settings:
    return Settings()