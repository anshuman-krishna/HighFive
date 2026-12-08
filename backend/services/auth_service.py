from __future__ import annotations

import hashlib
import hmac
import secrets
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from models.account import Account, AccountRole
from models.profile import AgeGroup, Profile, Role
from services.profile_service import ProfileService, profile_service

PBKDF2_ITERATIONS = 240_000
SHORT_SESSION = timedelta(hours=12)
LONG_SESSION = timedelta(days=30)

DEMO_EMAIL = "demo@highfive.app"
DEMO_PASSWORD = "practise-daily"

_PROFILE_ROLE = {
    AccountRole.learner: Role.learner,
    AccountRole.parent: Role.parent,
    AccountRole.educator: Role.educator,
}


class EmailTaken(Exception):
    pass


class InvalidCredentials(Exception):
    pass


@dataclass
class _Credential:
    account_id: str
    salt: bytes
    digest: bytes


@dataclass
class Session:
    token: str
    account_id: str
    expires_at: datetime


def normalise_email(email: str) -> str:
    return email.strip().lower()


class AuthService:
    def __init__(
        self,
        profiles: ProfileService = profile_service,
        *,
        iterations: int = PBKDF2_ITERATIONS,
        seed_demo: bool = False,
    ) -> None:
        self._profiles = profiles
        self._iterations = iterations
        self._accounts: dict[str, Account] = {}
        self._by_email: dict[str, _Credential] = {}
        self._sessions: dict[str, Session] = {}
        if seed_demo:
            self._seed_demo()

    def _seed_demo(self) -> None:
        demo = self._profiles.get_profile("profile-parent-1")
        if demo is None:
            return
        account = Account(
            id="account-demo",
            email=DEMO_EMAIL,
            display_name=demo.display_name,
            role=AccountRole.parent,
            age_group=AgeGroup.adult,
            profile_id=demo.id,
        )
        self._store(account, DEMO_PASSWORD)

    def _hash(self, password: str, salt: bytes) -> bytes:
        return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, self._iterations)

    def _store(self, account: Account, password: str) -> None:
        salt = secrets.token_bytes(16)
        self._accounts[account.id] = account
        self._by_email[account.email] = _Credential(account.id, salt, self._hash(password, salt))

    def email_taken(self, email: str) -> bool:
        return normalise_email(email) in self._by_email

    def register(
        self,
        *,
        email: str,
        password: str,
        display_name: str,
        role: AccountRole,
        age_group: AgeGroup,
        avatar: str = "mint",
        organisation: str | None = None,
    ) -> tuple[Account, Profile]:
        key = normalise_email(email)
        if key in self._by_email:
            raise EmailTaken(key)

        account_id = f"account-{uuid.uuid4().hex[:10]}"
        if role is not AccountRole.learner:
            age_group = AgeGroup.adult
        profile = self._profiles.create_profile(
            user_id=account_id,
            display_name=display_name,
            avatar=avatar,
            age_group=age_group,
            role=_PROFILE_ROLE[role],
        )
        account = Account(
            id=account_id,
            email=key,
            display_name=display_name,
            role=role,
            age_group=age_group,
            organisation=(organisation or "").strip() or None,
            profile_id=profile.id,
        )
        self._store(account, password)
        return account, profile

    def authenticate(self, email: str, password: str) -> Account:
        cred = self._by_email.get(normalise_email(email))
        # hash anyway so unknown emails take as long as wrong passwords
        salt = cred.salt if cred else b"\x00" * 16
        attempt = self._hash(password, salt)
        if cred is None or not hmac.compare_digest(attempt, cred.digest):
            raise InvalidCredentials
        return self._accounts[cred.account_id]

    def open_session(self, account: Account, *, remember: bool = False) -> Session:
        ttl = LONG_SESSION if remember else SHORT_SESSION
        session = Session(
            token=secrets.token_urlsafe(32),
            account_id=account.id,
            expires_at=datetime.now(timezone.utc) + ttl,
        )
        self._sessions[session.token] = session
        return session

    def resolve(self, token: str) -> tuple[Account, Session] | None:
        session = self._sessions.get(token)
        if session is None:
            return None
        if session.expires_at <= datetime.now(timezone.utc):
            self._sessions.pop(token, None)
            return None
        account = self._accounts.get(session.account_id)
        if account is None:
            return None
        return account, session

    def is_account(self, user_id: str) -> bool:
        """true for ids that belong to someone who signed up"""
        return user_id in self._accounts

    def close_session(self, token: str) -> bool:
        return self._sessions.pop(token, None) is not None


auth_service = AuthService(seed_demo=True)
