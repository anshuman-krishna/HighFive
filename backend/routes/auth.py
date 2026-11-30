from fastapi import APIRouter, Header, Response

from controllers.auth_controller import auth_controller
from views.auth_view import AuthResponse, LoginRequest, MeResponse, RegisterRequest

router = APIRouter(prefix="/auth", tags=["auth"])


def _bearer(authorization: str | None) -> str | None:
    if not authorization:
        return None
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        return None
    return token.strip()


@router.post("/register", response_model=AuthResponse, status_code=201)
def register(payload: RegisterRequest) -> AuthResponse:
    return auth_controller.register(payload)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    return auth_controller.login(payload)


@router.get("/me", response_model=MeResponse)
def me(authorization: str | None = Header(default=None)) -> MeResponse:
    return auth_controller.me(_bearer(authorization))


@router.post("/logout", status_code=204)
def logout(authorization: str | None = Header(default=None)) -> Response:
    auth_controller.logout(_bearer(authorization))
    return Response(status_code=204)
