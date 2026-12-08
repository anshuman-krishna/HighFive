from __future__ import annotations

import json
import logging

from starlette.types import ASGIApp, Receive, Scope, Send

_log = logging.getLogger("highfive.read_only")

WRITE_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})

# signing in only opens a session and scoring only reads the catalogue,
# so both keep working while stored data is frozen
ALLOWED_WRITES = frozenset({"/auth/login", "/auth/logout", "/cv/evaluate"})

READ_ONLY_CODE = "read_only"
READ_ONLY_HEADER = (b"x-highfive-mode", b"read-only")
READ_ONLY_MESSAGE = (
    "we're rebuilding our database right now, so changes can't be saved. "
    "browsing, signing in to existing accounts and practising all still work."
)


def is_blocked(method: str, path: str) -> bool:
    if method.upper() not in WRITE_METHODS:
        return False
    return path.rstrip("/") not in ALLOWED_WRITES


class ReadOnlyMiddleware:
    """Refuses writes with a 503 the frontend recognises, and tags every response."""

    def __init__(self, app: ASGIApp, *, enabled: bool) -> None:
        self.app = app
        self.enabled = enabled

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if not self.enabled or scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        if is_blocked(scope.get("method", "GET"), scope.get("path", "")):
            _log.info("write refused while read-only: %s %s", scope.get("method"), scope.get("path"))
            body = json.dumps({"detail": READ_ONLY_MESSAGE, "code": READ_ONLY_CODE}).encode()
            await send(
                {
                    "type": "http.response.start",
                    "status": 503,
                    "headers": [
                        (b"content-type", b"application/json"),
                        (b"content-length", str(len(body)).encode("latin-1")),
                        (b"retry-after", b"3600"),
                        READ_ONLY_HEADER,
                    ],
                }
            )
            await send({"type": "http.response.body", "body": body})
            return

        async def tagged(message: dict) -> None:
            if message["type"] == "http.response.start":
                message = {**message, "headers": [*message.get("headers", []), READ_ONLY_HEADER]}
            await send(message)

        await self.app(scope, receive, tagged)
