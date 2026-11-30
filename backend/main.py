import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp

from core.config import settings
from core.rate_limit import RateLimitMiddleware
from core.request_id import RequestIdLogFilter, RequestIdMiddleware, current_request_id
from core.server_timing import ServerTimingMiddleware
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
    app = FastAPI(
        title="HighFive API",
        version="0.1.0",
        description="foundation api for the HighFive sign language platform.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["x-request-id"],
    )

    @app.exception_handler(Exception)
    async def _on_unhandled(request: Request, exc: Exception) -> JSONResponse:  # noqa: ARG001
        rid = current_request_id() or "-"
        _log.exception("unhandled error in %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=500,
            content={
                "detail": "internal error — please try again.",
                "request_id": rid,
            },
        )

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
