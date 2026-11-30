from datetime import datetime, timedelta, timezone

import pytest

from models.account import AccountRole
from models.profile import AgeGroup, Role
from services.auth_service import (
    DEMO_EMAIL,
    DEMO_PASSWORD,
    AuthService,
    EmailTaken,
    InvalidCredentials,
)
from services.profile_service import ProfileService


@pytest.fixture
def profiles():
    return ProfileService()


@pytest.fixture
def svc(profiles):
    return AuthService(profiles, iterations=1_000)


def _register(svc, **overrides):
    fields = {
        "email": "Rhea@Example.com",
        "password": "fingers-10",
        "display_name": "rhea",
        "role": AccountRole.learner,
        "age_group": AgeGroup.teen,
    }
    fields.update(overrides)
    return svc.register(**fields)


def test_register_creates_linked_profile(svc, profiles):
    account, profile = _register(svc)
    assert account.profile_id == profile.id
    assert profiles.get_profile(profile.id) is not None
    assert profile.user_id == account.id


def test_register_lowercases_email(svc):
    account, _ = _register(svc)
    assert account.email == "rhea@example.com"


def test_register_learner_keeps_age_group(svc):
    account, profile = _register(svc)
    assert account.age_group is AgeGroup.teen
    assert profile.role is Role.learner


def test_register_educator_forces_adult(svc):
    account, profile = _register(svc, role=AccountRole.educator, age_group=AgeGroup.early)
    assert account.age_group is AgeGroup.adult
    assert profile.role is Role.educator


def test_register_blank_organisation_becomes_none(svc):
    account, _ = _register(svc, role=AccountRole.educator, organisation="   ")
    assert account.organisation is None


def test_register_duplicate_email_rejected(svc):
    _register(svc)
    with pytest.raises(EmailTaken):
        _register(svc, email="  rhea@example.COM ")


def test_authenticate_with_correct_password(svc):
    account, _ = _register(svc)
    assert svc.authenticate("rhea@example.com", "fingers-10").id == account.id


def test_authenticate_wrong_password(svc):
    _register(svc)
    with pytest.raises(InvalidCredentials):
        svc.authenticate("rhea@example.com", "fingers-11")


def test_authenticate_unknown_email(svc):
    with pytest.raises(InvalidCredentials):
        svc.authenticate("nobody@example.com", "whatever-1")


def test_passwords_are_not_stored_plain(svc):
    _register(svc)
    cred = svc._by_email["rhea@example.com"]
    assert b"fingers-10" not in cred.digest


def test_same_password_gets_different_salts(svc):
    _register(svc)
    _register(svc, email="other@example.com")
    a = svc._by_email["rhea@example.com"]
    b = svc._by_email["other@example.com"]
    assert a.salt != b.salt
    assert a.digest != b.digest


def test_session_resolves_to_account(svc):
    account, _ = _register(svc)
    session = svc.open_session(account)
    resolved = svc.resolve(session.token)
    assert resolved is not None
    assert resolved[0].id == account.id


def test_remember_me_lasts_longer(svc):
    account, _ = _register(svc)
    short = svc.open_session(account)
    long = svc.open_session(account, remember=True)
    assert long.expires_at - short.expires_at > timedelta(days=20)


def test_expired_session_is_dropped(svc):
    account, _ = _register(svc)
    session = svc.open_session(account)
    session.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
    assert svc.resolve(session.token) is None
    assert svc.resolve(session.token) is None


def test_close_session(svc):
    account, _ = _register(svc)
    session = svc.open_session(account)
    assert svc.close_session(session.token) is True
    assert svc.resolve(session.token) is None
    assert svc.close_session(session.token) is False


def test_unknown_token_resolves_to_none(svc):
    assert svc.resolve("not-a-real-token") is None


def test_demo_account_seeded(profiles):
    svc = AuthService(profiles, iterations=1_000, seed_demo=True)
    account = svc.authenticate(DEMO_EMAIL, DEMO_PASSWORD)
    assert account.profile_id == "profile-parent-1"


def test_email_taken(svc):
    assert svc.email_taken("rhea@example.com") is False
    _register(svc)
    assert svc.email_taken("RHEA@example.com") is True
