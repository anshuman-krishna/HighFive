from fastapi import APIRouter, Depends, Query, Response

from controllers.goal_controller import goal_controller
from core.ownership import guarded_profile
from views.goal_view import GoalResponse, PlanRequest, PracticeRequest

router = APIRouter(prefix="/goals", tags=["goals"])

TzOffset = Query(default=0, ge=-840, le=840)


@router.get("/{profile_id}", response_model=GoalResponse)
def get_goals(
    profile_id: str = Depends(guarded_profile),
    tz_offset_minutes: int = TzOffset,
) -> GoalResponse:
    return goal_controller.get(profile_id, tz_offset_minutes)


@router.put("/{profile_id}", response_model=GoalResponse)
def save_plan(
    payload: PlanRequest,
    profile_id: str = Depends(guarded_profile),
    tz_offset_minutes: int = TzOffset,
) -> GoalResponse:
    return goal_controller.save_plan(profile_id, payload, tz_offset_minutes)


@router.delete("/{profile_id}", status_code=204)
def clear_plan(profile_id: str = Depends(guarded_profile)) -> Response:
    goal_controller.clear_plan(profile_id)
    return Response(status_code=204)


@router.post("/{profile_id}/practice", response_model=GoalResponse)
def log_practice(
    payload: PracticeRequest,
    profile_id: str = Depends(guarded_profile),
) -> GoalResponse:
    return goal_controller.log_practice(profile_id, payload)
