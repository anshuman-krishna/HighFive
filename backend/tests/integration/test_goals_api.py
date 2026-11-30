from datetime import timedelta

import pytest

from services.goal_service import local_today

PROFILE = "profile-sam"


def _plan(**overrides):
    payload = {
        "headline": "sign a full bedtime story",
        "motivation": "my little brother is hard of hearing",
        "focus_areas": ["family", "feelings"],
        "level": "some",
        "daily_minutes": 20,
        "target_accuracy": 80,
        "signs_per_day": 8,
        "plan_days": 30,
        "practice_days": [0, 1, 2, 3, 4],
        "start_date": local_today().isoformat(),
        "reminder_time": "18:30",
    }
    payload.update(overrides)
    return payload


@pytest.fixture
def fresh_profile(client):
    body = client.post(
        "/profiles", json={"display_name": "goal-tester", "avatar": "mint"}
    ).json()
    return body["profile"]["id"]


def test_get_goals_for_new_profile_has_no_plan(client, fresh_profile):
    body = client.get(f"/goals/{fresh_profile}").json()["goals"]
    assert body["plan"] is None
    assert body["seconds_today"] == 0
    assert len(body["history"]) == 35


def test_get_goals_unknown_profile_is_404(client):
    assert client.get("/goals/nobody-here").status_code == 404


def test_save_plan_round_trips(client, fresh_profile):
    resp = client.put(f"/goals/{fresh_profile}", json=_plan())
    assert resp.status_code == 200
    plan = resp.json()["goals"]["plan"]
    assert plan["daily_minutes"] == 20
    assert plan["reminder_time"] == "18:30"
    assert client.get(f"/goals/{fresh_profile}").json()["goals"]["plan"]["headline"] == (
        "sign a full bedtime story"
    )


def test_save_plan_syncs_daily_sign_target(client, fresh_profile):
    client.put(f"/goals/{fresh_profile}", json=_plan(signs_per_day=11))
    summary = client.get(f"/progress/{fresh_profile}").json()["summary"]
    assert summary["daily_goal"]["target"] == 11


def test_save_plan_unknown_profile_is_404(client):
    assert client.put("/goals/nobody-here", json=_plan()).status_code == 404


@pytest.mark.parametrize(
    "field,value",
    [
        ("daily_minutes", 2),
        ("daily_minutes", 200),
        ("target_accuracy", 40),
        ("target_accuracy", 101),
        ("signs_per_day", 0),
        ("plan_days", 3),
        ("plan_days", 365),
        ("practice_days", []),
        ("practice_days", [7]),
        ("focus_areas", []),
        ("focus_areas", ["juggling"]),
        ("level", "expert"),
        ("headline", "hi"),
        ("reminder_time", "25:00"),
        ("reminder_time", "6pm"),
    ],
)
def test_save_plan_validation(client, field, value):
    assert client.put(f"/goals/{PROFILE}", json=_plan(**{field: value})).status_code == 422


def test_save_plan_without_reminder(client, fresh_profile):
    resp = client.put(f"/goals/{fresh_profile}", json=_plan(reminder_time=None))
    assert resp.json()["goals"]["plan"]["reminder_time"] is None


def test_delete_plan(client, fresh_profile):
    client.put(f"/goals/{fresh_profile}", json=_plan())
    assert client.delete(f"/goals/{fresh_profile}").status_code == 204
    assert client.get(f"/goals/{fresh_profile}").json()["goals"]["plan"] is None


def test_log_practice_adds_to_today(client, fresh_profile):
    client.post(f"/goals/{fresh_profile}/practice", json={"seconds": 90})
    body = client.post(f"/goals/{fresh_profile}/practice", json={"seconds": 30}).json()
    assert body["goals"]["seconds_today"] == 120


def test_log_practice_is_idempotent(client, fresh_profile):
    payload = {"seconds": 45, "idempotency_key": "replay-key-0001"}
    client.post(f"/goals/{fresh_profile}/practice", json=payload)
    body = client.post(f"/goals/{fresh_profile}/practice", json=payload).json()
    assert body["goals"]["seconds_today"] == 45


def test_log_practice_backfills_yesterday(client, fresh_profile):
    yesterday = (local_today() - timedelta(days=1)).isoformat()
    body = client.post(
        f"/goals/{fresh_profile}/practice", json={"seconds": 600, "day": yesterday}
    ).json()["goals"]
    assert body["history"][-2]["seconds"] == 600


def test_log_practice_rejects_far_future(client, fresh_profile):
    future = (local_today() + timedelta(days=10)).isoformat()
    resp = client.post(f"/goals/{fresh_profile}/practice", json={"seconds": 60, "day": future})
    assert resp.status_code == 422


def test_log_practice_rejects_zero_seconds(client, fresh_profile):
    resp = client.post(f"/goals/{fresh_profile}/practice", json={"seconds": 0})
    assert resp.status_code == 422


def test_log_practice_unknown_profile_is_404(client):
    resp = client.post("/goals/nobody-here/practice", json={"seconds": 60})
    assert resp.status_code == 404


def test_days_practiced_counts_within_plan(client, fresh_profile):
    start = (local_today() - timedelta(days=2)).isoformat()
    client.put(f"/goals/{fresh_profile}", json=_plan(start_date=start))
    client.post(f"/goals/{fresh_profile}/practice", json={"seconds": 300})
    body = client.get(f"/goals/{fresh_profile}").json()["goals"]
    assert body["day_of_plan"] == 3
    assert body["days_practiced"] == 1
