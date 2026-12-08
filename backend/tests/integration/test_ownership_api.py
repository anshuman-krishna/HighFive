"""a registered account's learner data is only served to that account"""

import uuid


def _signup(client) -> dict:
    payload = {
        "email": f"owner-{uuid.uuid4().hex[:8]}@example.com",
        "password": "open-palm-5",
        "display_name": "kim",
        "role": "learner",
        "age_group": "teen",
        "accepted_terms": True,
    }
    resp = client.post("/auth/register", json=payload)
    assert resp.status_code == 201
    return resp.json()


def _auth(token: str) -> dict:
    return {"authorization": f"Bearer {token}"}


def test_owner_can_read_their_profile(client):
    body = _signup(client)
    resp = client.get(f"/profiles/{body['profile']['id']}", headers=_auth(body["token"]))
    assert resp.status_code == 200


def test_stranger_gets_404_for_a_private_profile(client):
    body = _signup(client)
    assert client.get(f"/profiles/{body['profile']['id']}").status_code == 404


def test_another_account_cannot_read_it_either(client):
    owner = _signup(client)
    other = _signup(client)
    resp = client.get(f"/profiles/{owner['profile']['id']}", headers=_auth(other["token"]))
    assert resp.status_code == 404


def test_private_progress_goals_analytics_and_study_are_guarded(client):
    body = _signup(client)
    pid = body["profile"]["id"]
    for path in (f"/progress/{pid}", f"/goals/{pid}", f"/analytics/{pid}", f"/study/{pid}"):
        assert client.get(path).status_code == 404, path
        assert client.get(path, headers=_auth(body["token"])).status_code == 200, path


def test_listing_an_accounts_profiles_needs_its_token(client):
    body = _signup(client)
    uid = body["account"]["id"]
    assert client.get(f"/profiles?user_id={uid}").status_code == 404
    listed = client.get(f"/profiles?user_id={uid}", headers=_auth(body["token"])).json()["profiles"]
    assert [p["id"] for p in listed] == [body["profile"]["id"]]


def test_cannot_write_progress_for_someone_elses_profile(client):
    body = _signup(client)
    resp = client.post(
        "/progress",
        json={
            "profile_id": body["profile"]["id"],
            "routine_id": "greet-family",
            "gesture_id": "hello",
            "accuracy": 0.9,
            "band": "correct",
            "attempts": 1,
            "succeeded": True,
        },
    )
    assert resp.status_code == 404
    ok = client.post("/progress", headers=_auth(body["token"]), json={
        "profile_id": body["profile"]["id"],
        "routine_id": "greet-family",
        "gesture_id": "hello",
        "accuracy": 0.9,
        "band": "correct",
        "attempts": 1,
        "succeeded": True,
    })
    assert ok.status_code == 200


def test_demo_family_stays_open(client):
    assert client.get("/profiles/profile-alex").status_code == 200
    assert client.get("/progress/profile-alex").status_code == 200
