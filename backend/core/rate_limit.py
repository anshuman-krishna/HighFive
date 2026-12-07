from __future__ import annotations

import json
import logging
import os
import time

from starlette.types import ASGIApp, Receive, Scope, Send

from core.config import settings

_log = logging.getLogger("highfive.rate_limit")


# token bucket per ip and path. open post endpoints use HIGHFIVE_RATE_LIMIT
# (on by default in production); sign-in always has its own tighter bucket so
# passwords can't be guessed quickly
LIMITED_PATHS = frozenset(
    {"/cv/evaluate", "/progress", "/study/sessions", "/auth/login", "/auth/register"}
)
AUTH_PATHS = frozenset({"/auth/login", "/auth/register"})
DEFAULT_PROD_LIMIT = "240/60"
DEFAULT_AUTH_LIMIT = "10/60"

# caps memory if many distinct clients hit the api
_MAX_BUCKETS = 4096


def parse_limit(raw: str | None) -> tuple[int, float] | None:
    if not raw or not raw.strip():
        return None
    try:
        count_part, window_part = raw.split("/", 1)
        count = int(count_part)
        window = float(window_part)
    except ValueError:
        return None
    if count <= 0 or window <= 0:
        return None
    return count, window


class _Bucket:
    __slots__ = ("tokens", "updated", "limited")

    def __init__(self, tokens: float, updated: float) -> None:
        self.tokens = tokens
        self.updated = updated
        self.limited = False


class RateLimitMiddleware:
    def __init__(
        self,
        app: ASGIApp,
        raw_limit: str | None = None,
        raw_auth_limit: str | None = None,
    ) -> None:
        self.app = app
        if raw_limit is None:
            raw_limit = os.getenv(
                "HIGHFIVE_RATE_LIMIT", DEFAULT_PROD_LIMIT if settings.is_production else ""
            )
        if raw_auth_limit is None:
            raw_auth_limit = os.getenv("HIGHFIVE_AUTH_RATE_LIMIT", DEFAULT_AUTH_LIMIT)
        self.limit = parse_limit(raw_limit)
        self.auth_limit = parse_limit(raw_auth_limit)
        self._buckets: dict[str, _Bucket] = {}

    def _limit_for(self, path: str) -> tuple[int, float] | None:
        if path in AUTH_PATHS and self.auth_limit is not None:
            if self.limit is None:
                return self.auth_limit
            # whichever is stricter per second wins
            return min(self.limit, self.auth_limit, key=lambda lim: lim[0] / lim[1])
        return self.limit

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        path = scope.get("path")
        if scope["type"] != "http" or scope.get("method") != "POST" or path not in LIMITED_PATHS:
            await self.app(scope, receive, send)
            return
        limit = self._limit_for(path)
        if limit is None:
            await self.app(scope, receive, send)
            return

        retry_after = self._take(self._key(scope), limit)
        if retry_after is not None:
            await _send_429(scope, send, retry_after)
            return
        await self.app(scope, receive, send)

    def _key(self, scope: Scope) -> str:
        return f"{client_ip(scope)}:{scope['path']}"

    def _take(self, key: str, limit: tuple[int, float]) -> float | None:
        count, window = limit
        rate = count / window
        now = time.monotonic()

        bucket = self._buckets.get(key)
        if bucket is None:
            if len(self._buckets) >= _MAX_BUCKETS:
                self._prune(now, window)
            bucket = _Bucket(tokens=float(count), updated=now)
            self._buckets[key] = bucket
        else:
            bucket.tokens = min(float(count), bucket.tokens + (now - bucket.updated) * rate)
            bucket.updated = now

        if bucket.tokens >= 1.0:
            bucket.tokens -= 1.0
            bucket.limited = False
            return None
        if not bucket.limited:
            bucket.limited = True
            _log.warning("rate limit engaged for %s (limit %d/%gs)", key, count, window)
        return (1.0 - bucket.tokens) / rate

    def _prune(self, now: float, window: float) -> None:
        idle = [k for k, b in self._buckets.items() if now - b.updated > window]
        for k in idle:
            del self._buckets[k]
        if len(self._buckets) >= _MAX_BUCKETS:
            stalest = sorted(self._buckets, key=lambda k: self._buckets[k].updated)
            for k in stalest[: _MAX_BUCKETS // 4]:
                del self._buckets[k]


async def _send_429(scope: Scope, send: Send, retry_after: float) -> None:
    wait = max(1, int(retry_after + 0.999))
    body = json.dumps(
        {"detail": "too many requests. slow down and try again.", "retry_after": wait}
    ).encode("utf-8")
    headers = [
        (b"content-type", b"application/json"),
        (b"content-length", str(len(body)).encode("latin-1")),
        (b"retry-after", str(wait).encode("latin-1")),
    ]
    origin = _read_header(scope.get("headers") or (), b"origin")
    if origin and origin.decode("latin-1") in settings.cors_origins:
        headers.append((b"access-control-allow-origin", origin))
        headers.append((b"vary", b"origin"))
    await send({"type": "http.response.start", "status": 429, "headers": headers})
    await send({"type": "http.response.body", "body": body})


def _read_header(headers: list[tuple[bytes, bytes]] | tuple, name: bytes) -> bytes | None:
    for key, value in headers:
        if key.lower() == name:
            return value
    return None


def client_ip(scope: Scope) -> str:
    # behind a proxy the first forwarded hop is the visitor; only trusted when the
    # deployment says a proxy sits in front, otherwise anyone could spoof it
    if os.getenv("HIGHFIVE_TRUST_PROXY", "").strip().lower() in {"1", "true", "yes"}:
        forwarded = _read_header(scope.get("headers") or (), b"x-forwarded-for")
        if forwarded:
            first = forwarded.decode("latin-1").split(",", 1)[0].strip()
            if first:
                return first
    client = scope.get("client")
    return client[0] if client else "unknown"
