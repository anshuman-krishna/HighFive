"""who may read or change a learner's data.

the demo family and profiles made without an account are shared on purpose,
so anyone can open them. a profile that belongs to a registered account is
private: only a request carrying that account's session token gets through.
everyone else is told the profile doesn't exist, so ids can't be probed.
"""

from __future__ import annotations

from fastapi import Header, HTTPException, Path

from services.auth_service import auth_service
from services.profile_service import profile_service

_NOT_FOUND = HTTPException(status_code=404, detail="profile not found")


def bearer_token(authorization: str | None) -> str | None:
    if not authorization:
        return None
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        return None
    return token.strip()


def _caller_account_id(authorization: str | None) -> str | None:
    token = bearer_token(authorization)
    if token is None:
        return None
    resolved = auth_service.resolve(token)
    return resolved[0].id if resolved else None


def check_user(user_id: str | None, authorization: str | None) -> None:
    """refuses requests about a registered account's data from anyone else"""
    if user_id is None or not auth_service.is_account(user_id):
        return
    if _caller_account_id(authorization) != user_id:
        raise _NOT_FOUND


def check_profile(profile_id: str, authorization: str | None) -> None:
    profile = profile_service.get_profile(profile_id)
    if profile is None:
        return  # the route reports the missing profile itself
    check_user(profile.user_id, authorization)


def guarded_profile(
    profile_id: str = Path(max_length=64),
    authorization: str | None = Header(default=None),
) -> str:
    """a path parameter that only resolves for someone allowed to see it"""
    check_profile(profile_id, authorization)
    return profile_id
