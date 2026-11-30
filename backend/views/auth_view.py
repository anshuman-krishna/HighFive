from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from models.account import Account, AccountRole
from models.profile import AgeGroup, Profile

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class RegisterRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254, pattern=EMAIL_PATTERN)
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=40)
    role: AccountRole = AccountRole.learner
    age_group: AgeGroup = AgeGroup.adult
    avatar: str = Field(default="mint", min_length=1, max_length=24)
    organisation: str | None = Field(default=None, max_length=80)
    accepted_terms: bool

    @field_validator("display_name")
    @classmethod
    def _strip_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("display name can't be blank")
        return v

    @field_validator("password")
    @classmethod
    def _password_mix(cls, v: str) -> str:
        if v.isalpha() or v.isdigit():
            raise ValueError("password needs a mix of letters and numbers or symbols")
        return v

    @field_validator("accepted_terms")
    @classmethod
    def _must_accept(cls, v: bool) -> bool:
        if not v:
            raise ValueError("terms must be accepted")
        return v


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=128)
    remember: bool = False


class AuthResponse(BaseModel):
    token: str
    expires_at: datetime
    account: Account
    profile: Profile


class MeResponse(BaseModel):
    account: Account
    profile: Profile | None
    expires_at: datetime
