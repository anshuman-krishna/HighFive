"""The deployment guards: read-only mode, security headers and the body cap."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from core.read_only import READ_ONLY_CODE, ReadOnlyMiddleware, is_blocked
from core.security import BodySizeLimitMiddleware, SecurityHeadersMiddleware


def _app(*middleware: tuple[type, dict]) -> FastAPI:
    app = FastAPI()

    @app.get("/thing")
    def read_thing() -> dict:
        return {"ok": True}

    @app.post("/thing")
    def write_thing(payload: dict) -> dict:
        return {"size": len(payload.get("text", ""))}

    @app.post("/auth/login")
    def login() -> dict:
        return {"ok": True}

    @app.post("/cv/evaluate")
    def evaluate() -> dict:
        return {"ok": True}

    for cls, kwargs in middleware:
        app.add_middleware(cls, **kwargs)
    return app


# --- read-only ---


def test_reads_are_never_blocked():
    assert not is_blocked("GET", "/profiles")
    assert not is_blocked("HEAD", "/profiles")
    assert not is_blocked("OPTIONS", "/auth/register")


def test_writes_are_blocked_except_sign_in_and_scoring():
    assert is_blocked("POST", "/auth/register")
    assert is_blocked("PUT", "/goals/profile-sam/plan")
    assert is_blocked("delete", "/routines/custom-1")
    assert not is_blocked("POST", "/auth/login")
    assert not is_blocked("POST", "/auth/login/")
    assert not is_blocked("POST", "/cv/evaluate")


def test_read_only_refuses_writes_with_a_recognisable_503():
    client = TestClient(_app((ReadOnlyMiddleware, {"enabled": True})))
    res = client.post("/thing", json={"text": "hi"})
    assert res.status_code == 503
    assert res.json()["code"] == READ_ONLY_CODE
    assert res.headers["x-highfive-mode"] == "read-only"
    assert res.headers["retry-after"] == "3600"


def test_read_only_lets_reads_and_sign_in_through_and_tags_them():
    client = TestClient(_app((ReadOnlyMiddleware, {"enabled": True})))
    for res in (client.get("/thing"), client.post("/auth/login"), client.post("/cv/evaluate")):
        assert res.status_code == 200
        assert res.headers["x-highfive-mode"] == "read-only"


def test_read_only_disabled_changes_nothing():
    client = TestClient(_app((ReadOnlyMiddleware, {"enabled": False})))
    res = client.post("/thing", json={"text": "hi"})
    assert res.status_code == 200
    assert "x-highfive-mode" not in res.headers


# --- security headers ---


def test_security_headers_on_every_response():
    client = TestClient(_app((SecurityHeadersMiddleware, {})))
    res = client.get("/thing")
    assert res.headers["x-content-type-options"] == "nosniff"
    assert res.headers["x-frame-options"] == "DENY"
    assert res.headers["referrer-policy"] == "no-referrer"
    assert res.headers["cache-control"] == "no-store"
    assert "default-src 'none'" in res.headers["content-security-policy"]
    assert "strict-transport-security" not in res.headers


def test_hsts_only_when_asked():
    client = TestClient(_app((SecurityHeadersMiddleware, {"hsts": True})))
    assert "max-age=" in client.get("/thing").headers["strict-transport-security"]


def test_docs_get_a_looser_policy():
    client = TestClient(_app((SecurityHeadersMiddleware, {})))
    res = client.get("/docs")
    assert res.status_code == 200
    assert "content-security-policy" not in res.headers
    assert res.headers["x-content-type-options"] == "nosniff"


# --- body size ---


def test_small_bodies_pass():
    client = TestClient(_app((BodySizeLimitMiddleware, {"max_bytes": 1024})))
    res = client.post("/thing", json={"text": "a" * 100})
    assert res.status_code == 200
    assert res.json() == {"size": 100}


def test_declared_oversized_body_gets_413():
    client = TestClient(_app((BodySizeLimitMiddleware, {"max_bytes": 1024})))
    res = client.post("/thing", json={"text": "a" * 5000})
    assert res.status_code == 413


def test_streamed_oversized_body_gets_413():
    client = TestClient(_app((BodySizeLimitMiddleware, {"max_bytes": 1024})))

    def chunks():
        yield b'{"text": "'
        for _ in range(20):
            yield b"a" * 200
        yield b'"}'

    res = client.post("/thing", content=chunks(), headers={"content-type": "application/json"})
    assert res.status_code == 413
