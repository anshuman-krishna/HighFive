from __future__ import annotations

from fastapi import HTTPException

from services.auth_service import AuthService, EmailTaken, InvalidCredentials, auth_service
from services.profile_service import profile_service
from views.auth_view import AuthResponse, LoginRequest, MeResponse, RegisterRequest


class AuthController:
    def __init__(self, service: AuthService = auth_service) -> None:
        self._service = service

    def register(self, payload: RegisterRequest) -> AuthResponse:
        try:
            account, profile = self._service.register(
                email=payload.email,
                password=payload.password,
                display_name=payload.display_name,
                role=payload.role,
                age_group=payload.age_group,
                avatar=payload.avatar,
                organisation=payload.organisation,
            )
        except EmailTaken as exc:
            raise HTTPException(status_code=409, detail="an account with that email already exists") from exc
        session = self._service.open_session(account, remember=True)
        return AuthResponse(
            token=session.token, expires_at=session.expires_at, account=account, profile=profile
        )

    def login(self, payload: LoginRequest) -> AuthResponse:
        try:
            account = self._service.authenticate(payload.email, payload.password)
        except InvalidCredentials as exc:
            raise HTTPException(status_code=401, detail="email or password is wrong") from exc
        profile = profile_service.get_profile(account.profile_id)
        if profile is None:
            raise HTTPException(status_code=409, detail="account has no profile")
        session = self._service.open_session(account, remember=payload.remember)
        return AuthResponse(
            token=session.token, expires_at=session.expires_at, account=account, profile=profile
        )

    def me(self, token: str | None) -> MeResponse:
        resolved = self._service.resolve(token) if token else None
        if resolved is None:
            raise HTTPException(status_code=401, detail="not signed in")
        account, session = resolved
        return MeResponse(
            account=account,
            profile=profile_service.get_profile(account.profile_id),
            expires_at=session.expires_at,
        )

    def logout(self, token: str | None) -> None:
        if token:
            self._service.close_session(token)


auth_controller = AuthController()
