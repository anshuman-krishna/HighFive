from __future__ import annotations

from datetime import timedelta

from fastapi import HTTPException

from core.idempotency import IdempotencyCache
from models.goal import LearningPlan
from services.goal_service import GoalService, goal_service, local_today
from services.profile_service import profile_service
from services.progress_service import progress_service
from views.goal_view import GoalResponse, PlanRequest, PracticeRequest

# offline clients can replay a day's worth of queued minutes
_REPLAY_WINDOW_SECONDS = 24 * 60 * 60
_BACKFILL_DAYS = 60


class GoalController:
    def __init__(self, service: GoalService = goal_service) -> None:
        self._service = service
        self._seen: IdempotencyCache[GoalResponse] = IdempotencyCache(
            ttl_seconds=_REPLAY_WINDOW_SECONDS
        )

    @staticmethod
    def _require_profile(profile_id: str) -> None:
        if not profile_service.exists(profile_id):
            raise HTTPException(status_code=404, detail="profile not found")

    def get(self, profile_id: str, tz_offset_minutes: int = 0) -> GoalResponse:
        self._require_profile(profile_id)
        return GoalResponse(
            goals=self._service.snapshot(profile_id, tz_offset_minutes=tz_offset_minutes)
        )

    def save_plan(
        self, profile_id: str, payload: PlanRequest, tz_offset_minutes: int = 0
    ) -> GoalResponse:
        self._require_profile(profile_id)
        self._service.save_plan(LearningPlan(profile_id=profile_id, **payload.model_dump()))
        progress_service.set_daily_target(profile_id, payload.signs_per_day)
        return self.get(profile_id, tz_offset_minutes)

    def clear_plan(self, profile_id: str) -> None:
        self._require_profile(profile_id)
        self._service.clear_plan(profile_id)

    def log_practice(self, profile_id: str, payload: PracticeRequest) -> GoalResponse:
        self._require_profile(profile_id)
        key = f"{profile_id}:{payload.idempotency_key}" if payload.idempotency_key else None
        if key is not None:
            cached = self._seen.get(key)
            if cached is not None:
                return cached

        today = local_today(payload.tz_offset_minutes)
        day = payload.day or today
        if day > today + timedelta(days=1) or day < today - timedelta(days=_BACKFILL_DAYS):
            raise HTTPException(status_code=422, detail="day is outside the loggable window")

        self._service.log_practice(profile_id, day, payload.seconds)
        response = self.get(profile_id, payload.tz_offset_minutes)
        if key is not None:
            self._seen.set(key, response)
        return response


goal_controller = GoalController()
