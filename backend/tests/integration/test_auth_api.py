import uuid

from services.auth_service import DEMO_EMAIL, DEMO_PASSWORD


def _email() -> str:
    return f"learner-{uuid.uuid4().hex[:8]}@example.com"


def _signup(client, **overrides):
    payload = {
        "email": _email(),
        "password": "open-palm-5",
        "display_name": "jo",
        "role": "learner",
        "age_group": "teen",
        "accepted_terms": True,
    }
    payload.update(overrides)
    return client.post("/auth/register", json=payload)


def test_register_returns_201_with_token(client):
    resp = _signup(client)
    assert resp.status_code == 201
    body = resp.json()
    assert body["token"]
    assert body["account"]["profile_id"] == body["profile"]["id"]


def test_register_profile_shows_in_profile_list(client):
    body = _signup(client).json()
    ids = {p["id"] for p in client.get("/profiles").json()["profiles"]}
    assert body["profile"]["id"] in ids


def test_register_never_returns_password(client):
    body = _signup(client).json()
    assert "password" not in str(body).lower()


def test_register_duplicate_email_is_409(client):
    email = _email()
    assert _signup(client, email=email).status_code == 201
    assert _signup(client, email=email.upper()).status_code == 409


def test_register_requires_terms(client):
    assert _signup(client, accepted_terms=False).status_code == 422


def test_register_rejects_short_password(client):
    assert _signup(client, password="a1").status_code == 422


def test_register_rejects_letters_only_password(client):
    assert _signup(client, password="onlyletters").status_code == 422


def test_register_rejects_bad_email(client):
    assert _signup(client, email="not-an-email").status_code == 422


def test_register_rejects_unknown_role(client):
    assert _signup(client, role="admin").status_code == 422


def test_register_educator_keeps_organisation(client):
    body = _signup(client, role="educator", organisation="riverside primary").json()
    assert body["account"]["organisation"] == "riverside primary"
    assert body["profile"]["role"] == "educator"
    assert body["profile"]["age_group"] == "adult"


def test_login_demo_account(client):
    resp = client.post("/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
    assert resp.status_code == 200
    assert resp.json()["profile"]["id"] == "profile-parent-1"


def test_login_wrong_password_is_401(client):
    resp = client.post("/auth/login", json={"email": DEMO_EMAIL, "password": "nope-nope-1"})
    assert resp.status_code == 401


def test_login_unknown_email_is_401(client):
    resp = client.post("/auth/login", json={"email": _email(), "password": "open-palm-5"})
    assert resp.status_code == 401


def test_me_with_token(client):
    token = _signup(client).json()["token"]
    resp = client.get("/auth/me", headers={"authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert resp.json()["account"]["display_name"] == "jo"


def test_me_without_token_is_401(client):
    assert client.get("/auth/me").status_code == 401


def test_me_with_malformed_header_is_401(client):
    resp = client.get("/auth/me", headers={"authorization": "Token abc"})
    assert resp.status_code == 401


def test_logout_revokes_token(client):
    token = _signup(client).json()["token"]
    headers = {"authorization": f"Bearer {token}"}
    assert client.post("/auth/logout", headers=headers).status_code == 204
    assert client.get("/auth/me", headers=headers).status_code == 401


def test_logout_without_token_is_still_204(client):
    assert client.post("/auth/logout").status_code == 204
