from __future__ import annotations

import logging
import uuid
from contextvars import ContextVar
from typing import Awaitable, Callable

from starlette.types import ASGIApp, Message, Receive, Scope, Send


HEADER_NAME = "x-request-id"

# rejects oversized client ids so they never reach logs or headers
_MAX_INBOUND_LENGTH = 128

_request_id_var: ContextVar[str | None] = ContextVar("highfive_request_id", default=None)


def current_request_id() -> str | None:
    return _request_id_var.get()


def _coerce_inbound(raw: str | None) -> str | None:
    if not raw:
        return None
    candidate = raw.strip()
    if not candidate or len(candidate) > _MAX_INBOUND_LENGTH:
        return None
    if any(ord(c) < 0x20 or ord(c) > 0x7E for c in candidate):
        return None
    return candidate


def _fresh_id() -> str:
    return uuid.uuid4().hex


class RequestIdMiddleware:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] not in ("http", "websocket"):
            await self.app(scope, receive, send)
            return

        inbound = _read_header(scope.get("headers") or (), HEADER_NAME)
        request_id = _coerce_inbound(inbound) or _fresh_id()
        token = _request_id_var.set(request_id)

        async def send_with_header(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = list(message.get("headers") or [])
                headers.append((HEADER_NAME.encode("latin-1"), request_id.encode("latin-1")))
                message["headers"] = headers
            await send(message)

        try:
            await self.app(scope, receive, send_with_header)
        finally:
            _request_id_var.reset(token)


def _read_header(headers: list[tuple[bytes, bytes]] | tuple, name: str) -> str | None:
    target = name.lower().encode("latin-1")
    for key, value in headers:
        if key.lower() == target:
            try:
                return value.decode("latin-1")
            except UnicodeDecodeError:
                return None
    return None


class RequestIdLogFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = _request_id_var.get() or "-"
        return True
