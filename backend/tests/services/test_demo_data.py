from datetime import date, datetime, timedelta, timezone

from services import demo_data
from services.goal_service import GoalService
from services.progress_service import ProgressService
from services.study_service import StudyService


def _seeded():
    progress = ProgressService()
    goals = GoalService()
    study = StudyService()
    demo_data.seed_progress(progress)
    demo_data.seed_goals(goals, progress)
    demo_data.seed_study(study)
    return progress, goals, study


def test_every_demo_learner_has_history():
    progress, _, _ = _seeded()
    for learner in demo_data._LEARNERS:
        summary = progress.summary(learner.profile_id)
        assert summary.total_attempts > 0, learner.profile_id
        assert summary.total_xp > 0, learner.profile_id
        assert 0 < summary.avg_accuracy <= 1


def test_seeding_is_deterministic():
    a, _, _ = _seeded()
    b, _, _ = _seeded()
    for learner in demo_data._LEARNERS:
        sa, sb = a.summary(learner.profile_id), b.summary(learner.profile_id)
        assert sa.total_attempts == sb.total_attempts
        assert sa.total_xp == sb.total_xp


def test_history_never_lands_in_the_future():
    progress, _, _ = _seeded()
    now = datetime.now(timezone.utc) + timedelta(minutes=1)
    for learner in demo_data._LEARNERS:
        for record in progress.all_records(learner.profile_id):
            assert record.created_at <= now


def test_lapsed_learner_shows_no_streak():
    progress, _, _ = _seeded()
    lapsed = [l for l in demo_data._LEARNERS if l.streak == 0]
    assert lapsed, "the demo should include someone who fell off"
    for learner in lapsed:
        assert progress.summary(learner.profile_id).current_streak == 0


def test_learners_differ_from_each_other():
    progress, _, _ = _seeded()
    xps = {progress.summary(l.profile_id).total_xp for l in demo_data._LEARNERS}
    assert len(xps) == len(demo_data._LEARNERS)


def test_plans_are_seeded_for_some_learners():
    _, goals, _ = _seeded()
    with_plans = [l.profile_id for l in demo_data._LEARNERS if goals.get_plan(l.profile_id)]
    assert len(with_plans) >= 2


def test_refresh_only_runs_once_per_day():
    demo_data.mark_seeded(date(2000, 1, 1))
    assert demo_data.refresh_if_stale() is True
    assert demo_data.refresh_if_stale() is False
