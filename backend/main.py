import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp

from core.config import settings
from core.rate_limit import RateLimitMiddleware
from core.read_only import ReadOnlyMiddleware
from core.security import BodySizeLimitMiddleware, SecurityHeadersMiddleware
from core.request_id import RequestIdLogFilter, RequestIdMiddleware, current_request_id
from core.server_timing import ServerTimingMiddleware
from services import demo_data
from routes import analytics, auth, cv, goals, health, lessons, profiles, progress, routines, study


def _configure_logging() -> None:
    root = logging.getLogger()
    # skip if already configured, uvicorn --reload re-imports this module
    if any(getattr(h, "_highfive", False) for h in root.handlers):
        return
    handler = logging.StreamHandler()
    handler._highfive = True  # type: ignore[attr-defined]
    handler.setFormatter(
        logging.Formatter(
            "%(asctime)s %(levelname)s %(name)s [rid=%(request_id)s] %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S",
        )
    )
    handler.addFilter(RequestIdLogFilter())
    root.addHandler(handler)
    if root.level > logging.INFO or root.level == logging.NOTSET:
        root.setLevel(logging.INFO)


_configure_logging()
_log = logging.getLogger("highfive.api")


def create_app() -> FastAPI:
    docs_enabled = not settings.is_production
    app = FastAPI(
        title="HighFive API",
        version="0.2.0",
        description="api for the HighFive sign language platform.",
        docs_url="/docs" if docs_enabled else None,
        redoc_url="/redoc" if docs_enabled else None,
        openapi_url="/openapi.json" if docs_enabled else None,
    )

    # added innermost first: cors ends up outermost so even refusals carry its headers
    app.add_middleware(BodySizeLimitMiddleware, max_bytes=settings.max_body_bytes)
    app.add_middleware(ReadOnlyMiddleware, enabled=settings.read_only)
    app.add_middleware(SecurityHeadersMiddleware, hsts=settings.is_production)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["content-type", "authorization", "x-request-id"],
        expose_headers=["x-request-id", "x-highfive-mode", "retry-after"],
        max_age=600,
    )

    @app.exception_handler(Exception)
    async def _on_unhandled(request: Request, exc: Exception) -> JSONResponse:  # noqa: ARG001
        rid = current_request_id() or "-"
        _log.exception("unhandled error in %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=500,
            content={
                "detail": "something went wrong on our side. please try again.",
                "request_id": rid,
            },
        )

    demo_data.mark_seeded()
    if settings.read_only:

        @app.middleware("http")
        async def _fresh_starter_data(request: Request, call_next):  # noqa: ANN001, ANN202
            demo_data.refresh_if_stale()
            return await call_next(request)

    app.include_router(health.router)
    app.include_router(lessons.router)
    app.include_router(routines.router)
    app.include_router(cv.router)
    app.include_router(profiles.router)
    app.include_router(progress.router)
    app.include_router(analytics.router)
    app.include_router(study.router)
    app.include_router(auth.router)
    app.include_router(goals.router)

    return app


# wrapped at the asgi layer so the request id is set before fastapi's exception handler runs
fastapi_app: ASGIApp = create_app()
fastapi_app = RateLimitMiddleware(ServerTimingMiddleware(fastapi_app))
app: ASGIApp = RequestIdMiddleware(fastapi_app)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
