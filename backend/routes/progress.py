from fastapi import APIRouter, Depends, Header, Query

from controllers.progress_controller import progress_controller
from core.ownership import check_profile, guarded_profile
from views.progress_view import (
    DailyGoalUpdateRequest,
    DailyGoalUpdateResponse,
    ProgressCreateRequest,
    ProgressCreateResponse,
    ProgressResponse,
)

router = APIRouter(prefix="/progress", tags=["progress"])


@router.post("", response_model=ProgressCreateResponse)
def create_progress(
    payload: ProgressCreateRequest,
    authorization: str | None = Header(default=None),
) -> ProgressCreateResponse:
    check_profile(payload.profile_id, authorization)
    return progress_controller.record(payload)


@router.get("/{profile_id}", response_model=ProgressResponse)
def get_progress(
    profile_id: str = Depends(guarded_profile),
    limit: int = Query(25, ge=1, le=200),
) -> ProgressResponse:
    return progress_controller.get_for(profile_id, limit=limit)


@router.put("/{profile_id}/goal", response_model=DailyGoalUpdateResponse)
def set_daily_goal(
    payload: DailyGoalUpdateRequest,
    profile_id: str = Depends(guarded_profile),
) -> DailyGoalUpdateResponse:
    return progress_controller.set_daily_goal(profile_id, payload)
