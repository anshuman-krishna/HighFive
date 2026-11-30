from datetime import timedelta

import pytest

from models.goal import FocusArea, LearningPlan, SkillLevel
from services.goal_service import DAY_SECONDS, GoalService, local_today


@pytest.fixture
def svc():
    return GoalService()


def _plan(**overrides):
    fields = {
        "profile_id": "profile-x",
        "headline": "chat with my cousin",
        "focus_areas": [FocusArea.everyday, FocusArea.family],
        "level": SkillLevel.new,
        "daily_minutes": 15,
        "target_accuracy": 85,
        "signs_per_day": 6,
        "plan_days": 30,
        "practice_days": [0, 2, 4],
        "start_date": local_today(),
    }
    fields.update(overrides)
    return LearningPlan(**fields)


def test_no_plan_by_default(svc):
    assert svc.get_plan("profile-x") is None


def test_save_and_get_plan(svc):
    svc.save_plan(_plan())
    assert svc.get_plan("profile-x").headline == "chat with my cousin"


def test_save_plan_dedupes_and_sorts_days(svc):
    stored = svc.save_plan(_plan(practice_days=[4, 0, 4, 2]))
    assert stored.practice_days == [0, 2, 4]


def test_save_plan_dedupes_focus_areas(svc):
    stored = svc.save_plan(_plan(focus_areas=[FocusArea.safety, FocusArea.safety]))
    assert stored.focus_areas == [FocusArea.safety]


def test_resave_keeps_created_at(svc):
    first = svc.save_plan(_plan())
    second = svc.save_plan(_plan(daily_minutes=30))
    assert second.created_at == first.created_at
    assert second.updated_at >= first.updated_at
    assert second.daily_minutes == 30


def test_clear_plan(svc):
    svc.save_plan(_plan())
    assert svc.clear_plan("profile-x") is True
    assert svc.get_plan("profile-x") is None
    assert svc.clear_plan("profile-x") is False


def test_log_practice_accumulates(svc):
    today = local_today()
    svc.log_practice("profile-x", today, 120)
    assert svc.log_practice("profile-x", today, 30) == 150


def test_log_practice_caps_at_one_day(svc):
    today = local_today()
    svc.log_practice("profile-x", today, DAY_SECONDS)
    assert svc.log_practice("profile-x", today, 500) == DAY_SECONDS


def test_negative_seconds_ignored(svc):
    today = local_today()
    assert svc.log_practice("profile-x", today, -50) == 0


def test_snapshot_without_plan(svc):
    snap = svc.snapshot("profile-x")
    assert snap.plan is None
    assert snap.day_of_plan == 0
    assert snap.days_practiced == 0
    assert snap.seconds_today == 0


def test_snapshot_history_length_and_order(svc):
    snap = svc.snapshot("profile-x", history_days=7)
    assert len(snap.history) == 7
    assert snap.history[-1].date == snap.today
    assert snap.history[0].date == snap.today - timedelta(days=6)


def test_snapshot_reports_today(svc):
    svc.log_practice("profile-x", local_today(), 420)
    assert svc.snapshot("profile-x").seconds_today == 420


def test_day_of_plan_counts_from_start(svc):
    svc.save_plan(_plan(start_date=local_today() - timedelta(days=4)))
    assert svc.snapshot("profile-x").day_of_plan == 5


def test_day_of_plan_zero_before_start(svc):
    svc.save_plan(_plan(start_date=local_today() + timedelta(days=3)))
    assert svc.snapshot("profile-x").day_of_plan == 0


def test_day_of_plan_caps_at_length(svc):
    svc.save_plan(_plan(start_date=local_today() - timedelta(days=60), plan_days=30))
    assert svc.snapshot("profile-x").day_of_plan == 30


def test_days_practiced_needs_a_full_minute(svc):
    today = local_today()
    svc.save_plan(_plan(start_date=today - timedelta(days=3)))
    svc.log_practice("profile-x", today, 59)
    svc.log_practice("profile-x", today - timedelta(days=1), 60)
    svc.log_practice("profile-x", today - timedelta(days=2), 900)
    assert svc.snapshot("profile-x").days_practiced == 2


def test_days_practiced_ignores_days_before_plan(svc):
    today = local_today()
    svc.save_plan(_plan(start_date=today))
    svc.log_practice("profile-x", today - timedelta(days=1), 600)
    assert svc.snapshot("profile-x").days_practiced == 0
