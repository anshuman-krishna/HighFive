"""Starter activity for the household that ships with the app.

Everything is generated from a fixed seed but anchored to today's date, so a
fresh server always shows a lived-in history: streaks that end today, plans in
progress, practice minutes and study tallies that line up with each other.
"""

from __future__ import annotations

import hashlib
import random
import threading
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from services.goal_service import GoalService
    from services.progress_service import ProgressService
    from services.study_service import StudyService

_RNG_SEED = 20261207

# finger groups, used to give each learner a believable weak spot
_FINGER_JOINTS: dict[str, tuple[int, ...]] = {
    "thumb": (1, 2, 3, 4),
    "index": (5, 6, 7, 8),
    "middle": (9, 10, 11, 12),
    "ring": (13, 14, 15, 16),
    "pinky": (17, 18, 19, 20),
}


@dataclass(frozen=True)
class _Learner:
    profile_id: str
    history_days: int  # how far back their first session is
    streak: int  # unbroken run of days ending today (0 = lapsed)
    skip_chance: float  # chance of missing a day before the streak
    skill: float  # starting accuracy
    growth: float  # accuracy gained across the whole history
    weak_finger: str
    reach: int  # how many lessons along the path they've got to


_LEARNERS: tuple[_Learner, ...] = (
    _Learner("profile-parent-1", 26, 6, 0.3, 0.6, 0.18, "ring", 15),
    _Learner("profile-alex", 14, 4, 0.25, 0.55, 0.2, "pinky", 9),
    _Learner("profile-sam", 33, 12, 0.15, 0.66, 0.2, "thumb", 27),
    _Learner("profile-mia", 9, 2, 0.35, 0.5, 0.16, "ring", 4),
    _Learner("profile-noah", 20, 0, 0.3, 0.6, 0.14, "middle", 11),
    _Learner("profile-ava", 6, 5, 0.0, 0.52, 0.12, "pinky", 2),
)


def _difficulty(gesture_id: str) -> float:
    digest = hashlib.sha256(gesture_id.encode()).digest()
    return (digest[0] / 255) * 0.16


def _active_days(learner: _Learner, rng: random.Random, today: date) -> list[date]:
    days: list[date] = []
    streak_start = today - timedelta(days=max(learner.streak - 1, 0))
    for offset in range(learner.history_days, -1, -1):
        day = today - timedelta(days=offset)
        if learner.streak and day >= streak_start:
            days.append(day)
            continue
        if learner.streak == 0 and offset <= 1:
            continue  # lapsed learners haven't been back for a couple of days
        if learner.streak and day == streak_start - timedelta(days=1):
            continue  # the day before a streak is, by definition, a gap
        if rng.random() >= learner.skip_chance:
            days.append(day)
    return days


def _checkpoint_steps(unit_lessons: tuple[str, ...], by_id: dict) -> list[str]:
    """five signs from across a unit, matching how the site builds its checkpoints"""
    signs: list[str] = []
    for lesson in unit_lessons:
        for step in by_id[lesson].steps if lesson in by_id else ():
            if step.gesture_id not in signs:
                signs.append(step.gesture_id)
    count = min(5, len(signs))
    picks: list[str] = []
    for i in range(count):
        sign = signs[(i * len(signs)) // count]
        if sign not in picks:
            picks.append(sign)
    return picks


def seed_progress(service: ProgressService, *, now: datetime | None = None) -> None:
    from services.curriculum import PATH_ORDER, PATH_UNITS, checkpoint_id
    from services.routine_service import _SEED as routine_seed

    now = now or datetime.now(timezone.utc)
    today = now.date()
    rng = random.Random(_RNG_SEED)
    by_id = {r.id: r for r in routine_seed}
    path = [by_id[i] for i in PATH_ORDER if i in by_id]
    if not path:
        return
    unit_end = {lessons[-1]: (unit_id, lessons) for unit_id, lessons in PATH_UNITS}

    for learner in _LEARNERS:
        days = _active_days(learner, rng, today)
        if not days:
            continue
        first = days[0]
        span = max((today - first).days, 1)
        weak_joints = _FINGER_JOINTS[learner.weak_finger]
        frontier = 0  # the next lesson along the path they haven't finished
        reach = min(learner.reach, len(path))

        def play(routine_id: str, gesture_ids: list[str], when: datetime, frac: float) -> bool:
            all_good = True
            last = len(gesture_ids) - 1
            for i, gesture_id in enumerate(gesture_ids):
                accuracy = learner.skill + learner.growth * frac - _difficulty(gesture_id)
                accuracy = round(min(0.99, max(0.28, accuracy + rng.gauss(0, 0.09))), 4)
                succeeded = accuracy >= 0.5
                all_good = all_good and succeeded
                if accuracy >= 0.9:
                    incorrect: list[int] = []
                else:
                    misses = rng.randint(1, 3)
                    picks = set(rng.sample(weak_joints, min(misses, len(weak_joints))))
                    if rng.random() < 0.4:
                        picks.add(rng.randint(1, 20))
                    incorrect = sorted(picks)
                band = "correct" if accuracy >= 0.85 else "partial" if succeeded else "incorrect"
                _record(
                    service,
                    profile_id=learner.profile_id,
                    routine_id=routine_id,
                    gesture_id=gesture_id,
                    accuracy=accuracy,
                    band=band,
                    attempts=1 if accuracy >= 0.8 else rng.randint(2, 4),
                    succeeded=succeeded,
                    incorrect=incorrect,
                    when=when + timedelta(seconds=40 * i),
                    completed_routine=(i == last and all_good),
                )
            return all_good

        for d, day in enumerate(days):
            frac = (day - first).days / span
            sessions = rng.randint(1, 3)
            hour = rng.randint(7, 19)
            # spread the remaining lessons over the remaining days so everyone
            # ends up roughly where their reach says
            behind = frontier < reach * (d + 1) / len(days)
            for session in range(sessions):
                minute = rng.randint(0, 59)
                when = datetime(
                    day.year, day.month, day.day, min(hour + session * 2, 22), minute,
                    tzinfo=timezone.utc,
                )
                if when > now:
                    when = now - timedelta(minutes=rng.randint(5, 90) * (sessions - session))
                if frontier < reach and (behind or rng.random() < 0.45):
                    lesson = path[frontier]
                    if play(lesson.id, [s.gesture_id for s in lesson.steps], when, frac):
                        frontier += 1
                        behind = frontier < reach * (d + 1) / len(days)
                        finished = unit_end.get(lesson.id)
                        if finished and frontier <= reach:
                            unit_id, lessons = finished
                            # checkpoints get a few goes, like a learner would give them
                            for attempt in range(4):
                                if play(
                                    checkpoint_id(unit_id),
                                    _checkpoint_steps(lessons, by_id),
                                    when + timedelta(minutes=6 + attempt * 3),
                                    max(frac, 0.6),
                                ):
                                    break
                elif frontier > 0:
                    review = path[rng.randrange(frontier)]
                    play(review.id, [s.gesture_id for s in review.steps], when, frac)
                else:
                    lesson = path[0]
                    if play(lesson.id, [s.gesture_id for s in lesson.steps], when, frac):
                        frontier = 1


def _record(service: ProgressService, **kw) -> None:
    from models.progress import ProgressRecord

    service.record(
        ProgressRecord(
            profile_id=kw["profile_id"],
            routine_id=kw["routine_id"],
            gesture_id=kw["gesture_id"],
            accuracy=kw["accuracy"],
            band=kw["band"],
            attempts=kw["attempts"],
            succeeded=kw["succeeded"],
            incorrect_points=kw["incorrect"],
            tz_offset_minutes=0,
            created_at=kw["when"],
        ),
        completed_routine=kw["completed_routine"],
    )


_PLANS: dict[str, dict] = {
    "profile-parent-1": {
        "headline": "sign with the kids at dinner",
        "motivation": "so mealtimes feel easy for everyone at the table.",
        "focus_areas": ["family", "everyday"],
        "level": "some",
        "daily_minutes": 15,
        "target_accuracy": 80,
        "signs_per_day": 4,
        "plan_days": 30,
        "practice_days": [0, 1, 2, 3, 4, 6],
        "started_days_ago": 25,
        "reminder_time": "19:30",
    },
    "profile-sam": {
        "headline": "spell my whole name without looking",
        "motivation": "",
        "focus_areas": ["alphabet", "conversation"],
        "level": "comfortable",
        "daily_minutes": 20,
        "target_accuracy": 85,
        "signs_per_day": 6,
        "plan_days": 45,
        "practice_days": [0, 1, 2, 3, 4, 5, 6],
        "started_days_ago": 32,
        "reminder_time": "17:00",
    },
    "profile-alex": {
        "headline": "say hi to my class",
        "motivation": "",
        "focus_areas": ["everyday", "feelings"],
        "level": "new",
        "daily_minutes": 10,
        "target_accuracy": 70,
        "signs_per_day": 3,
        "plan_days": 21,
        "practice_days": [0, 2, 4, 5],
        "started_days_ago": 13,
        "reminder_time": None,
    },
    "profile-noah": {
        "headline": "ask for help when i need it",
        "motivation": "",
        "focus_areas": ["safety", "everyday"],
        "level": "some",
        "daily_minutes": 10,
        "target_accuracy": 75,
        "signs_per_day": 3,
        "plan_days": 30,
        "practice_days": [0, 1, 2, 3, 4],
        "started_days_ago": 19,
        "reminder_time": "16:00",
    },
}


def seed_goals(
    service: GoalService, progress: ProgressService, *, now: datetime | None = None
) -> None:
    from models.goal import LearningPlan

    now = now or datetime.now(timezone.utc)
    today = now.date()
    rng = random.Random(_RNG_SEED + 1)

    for profile_id, spec in _PLANS.items():
        start = today - timedelta(days=spec["started_days_ago"])
        created = datetime.combine(start, datetime.min.time(), tzinfo=timezone.utc) + timedelta(
            hours=20
        )
        plan = LearningPlan(
            profile_id=profile_id,
            start_date=start,
            created_at=created,
            updated_at=created,
            **{k: v for k, v in spec.items() if k != "started_days_ago"},
        )
        service._plans[profile_id] = plan  # noqa: SLF001

    for learner in _LEARNERS:
        steps_by_day: dict[date, int] = {}
        for record in progress.all_records(learner.profile_id):
            day = record.created_at.date()
            steps_by_day[day] = steps_by_day.get(day, 0) + 1
        for day, steps in steps_by_day.items():
            seconds = steps * rng.randint(35, 70) + rng.randint(60, 300)
            if day == today:
                seconds = min(seconds, 9 * 60)  # today is still in progress
            service.log_practice(learner.profile_id, day, seconds)


_STUDY_DECKS = ("basics", "needs", "feelings", "people", "things", "mealtime", "family-home")


def seed_study(service: StudyService, *, now: datetime | None = None) -> None:
    now = now or datetime.now(timezone.utc)
    rng = random.Random(_RNG_SEED + 2)
    for learner in _LEARNERS:
        sessions = rng.randint(3, 6 + learner.history_days // 4)
        last = now - timedelta(hours=rng.randint(2, 40))
        for i in range(sessions):
            deck = rng.choice(_STUDY_DECKS)
            mode = "quiz" if rng.random() < 0.45 else "browse"
            seen = rng.randint(6, 14)
            correct = round(seen * min(0.95, learner.skill + rng.uniform(0.05, 0.3)))
            service.record_session(learner.profile_id, deck, mode, seen, correct if mode == "quiz" else 0)
            if i == sessions - 1:
                service._state[learner.profile_id].last_studied_at = last  # noqa: SLF001


# while writes are frozen the only data is this starter set, so it is safe to
# rebuild it when the calendar moves on; that keeps streaks ending "today"
_lock = threading.Lock()
_seeded_on: date | None = None


def mark_seeded(day: date | None = None) -> None:
    global _seeded_on
    _seeded_on = day or datetime.now(timezone.utc).date()


def refresh_if_stale() -> bool:
    global _seeded_on
    today = datetime.now(timezone.utc).date()
    if _seeded_on == today:
        return False
    with _lock:
        if _seeded_on == today:
            return False
        from services.goal_service import goal_service
        from services.progress_service import progress_service
        from services.study_service import study_service

        progress_service.reset()
        goal_service.reset()
        study_service.reset()
        seed_progress(progress_service)
        seed_goals(goal_service, progress_service)
        seed_study(study_service)
        _seeded_on = today
        return True
