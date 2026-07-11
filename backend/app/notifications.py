"""Sends a Telegram notification whenever a new contact message arrives.

Best-effort only: if the bot isn't configured, or Telegram's API is briefly
unreachable, we log it and move on — a failed notification should never
prevent the contact form submission from succeeding.
"""

import logging

import httpx

from .config import get_settings
from . import schemas

logger = logging.getLogger(__name__)

settings = get_settings()

TELEGRAM_API_URL = "https://api.telegram.org/bot{token}/sendMessage"


def notify_new_contact_message(message: schemas.ContactMessageOut) -> None:
    if not settings.telegram_bot_token or not settings.telegram_chat_id:
        return  # Telegram notifications not configured — skip silently

    text = (
        "📩 Yangi xabar saytdan!\n\n"
        f"👤 Ism: {message.name}\n"
        f"✉️ Email: {message.email}\n\n"
        f"{message.message}"
    )

    url = TELEGRAM_API_URL.format(token=settings.telegram_bot_token)

    try:
        response = httpx.post(
            url,
            json={"chat_id": settings.telegram_chat_id, "text": text},
            timeout=5.0,
        )
        response.raise_for_status()
    except Exception:
        # Never let a Telegram outage break the contact form.
        logger.exception("Failed to send Telegram notification")
