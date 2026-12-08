from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime, timedelta, timezone

from models.goal import GoalSnapshot, LearningPlan, PracticeDay

DAY_SECONDS = 24 * 60 * 60
HISTORY_DAYS = 35
# a day only counts as practised once there's at least a minute on the clock
PRACTISED_THRESHOLD_SECONDS = 60


def local_today(tz_offset_minutes: int = 0) -> date:
    return (datetime.now(timezone.utc) + timedelta(minutes=tz_offset_minutes)).date()


class GoalService:
    def __init__(self, *, seed_demo: bool = False) -> None:
        self._plans: dict[str, LearningPlan] = {}
        self._practice: dict[str, dict[date, int]] = defaultdict(dict)
        if seed_demo:
            from services.demo_data import seed_goals
            from services.progress_service import progress_service

            seed_goals(self, progress_service)

    def reset(self) -> None:
        self._plans.clear()
        self._practice.clear()

    def get_plan(self, profile_id: str) -> LearningPlan | None:
        return self._plans.get(profile_id)

    def save_plan(self, plan: LearningPlan) -> LearningPlan:
        existing = self._plans.get(plan.profile_id)
        now = datetime.now(timezone.utc)
        stored = plan.model_copy(
            update={
                "created_at": existing.created_at if existing else now,
                "updated_at": now,
                "practice_days": sorted(set(plan.practice_days)),
                "focus_areas": list(dict.fromkeys(plan.focus_areas)),
            }
        )
        self._plans[plan.profile_id] = stored
        return stored

    def clear_plan(self, profile_id: str) -> bool:
        return self._plans.pop(profile_id, None) is not None

    def log_practice(self, profile_id: str, day: date, seconds: int) -> int:
        days = self._practice[profile_id]
        total = min(days.get(day, 0) + max(seconds, 0), DAY_SECONDS)
        days[day] = total
        return total

    def seconds_on(self, profile_id: str, day: date) -> int:
        return self._practice.get(profile_id, {}).get(day, 0)

    def snapshot(
        self,
        profile_id: str,
        *,
        tz_offset_minutes: int = 0,
        history_days: int = HISTORY_DAYS,
    ) -> GoalSnapshot:
        today = local_today(tz_offset_minutes)
        plan = self._plans.get(profile_id)
        days = self._practice.get(profile_id, {})

        history = [
            PracticeDay(date=d, seconds=days.get(d, 0))
            for d in (today - timedelta(days=offset) for offset in range(history_days - 1, -1, -1))
        ]

        return GoalSnapshot(
            profile_id=profile_id,
            plan=plan,
            today=today,
            seconds_today=days.get(today, 0),
            day_of_plan=self._day_of_plan(plan, today),
            days_practiced=self._days_practised(plan, days, today),
            history=history,
        )

    @staticmethod
    def _day_of_plan(plan: LearningPlan | None, today: date) -> int:
        if plan is None or today < plan.start_date:
            return 0
        return min((today - plan.start_date).days + 1, plan.plan_days)

    @staticmethod
    def _days_practised(plan: LearningPlan | None, days: dict[date, int], today: date) -> int:
        if plan is None:
            return 0
        end = min(plan.start_date + timedelta(days=plan.plan_days - 1), today)
        return sum(
            1
            for d, secs in days.items()
            if plan.start_date <= d <= end and secs >= PRACTISED_THRESHOLD_SECONDS
        )


goal_service = GoalService(seed_demo=True)
