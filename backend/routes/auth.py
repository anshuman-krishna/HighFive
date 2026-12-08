from fastapi import APIRouter, Header, Response

from controllers.auth_controller import auth_controller
from core.ownership import bearer_token
from views.auth_view import AuthResponse, LoginRequest, MeResponse, RegisterRequest

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=201)
def register(payload: RegisterRequest) -> AuthResponse:
    return auth_controller.register(payload)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    return auth_controller.login(payload)


@router.get("/me", response_model=MeResponse)
def me(authorization: str | None = Header(default=None)) -> MeResponse:
    return auth_controller.me(bearer_token(authorization))


@router.post("/logout", status_code=204)
def logout(authorization: str | None = Header(default=None)) -> Response:
    auth_controller.logout(bearer_token(authorization))
    return Response(status_code=204)
