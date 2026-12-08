from fastapi import APIRouter, Depends, Header

from controllers.study_controller import study_controller
from core.ownership import check_profile, guarded_profile
from views.study_view import (
    StudySessionRequest,
    StudySessionResponse,
    StudyStatsResponse,
)

router = APIRouter(prefix="/study", tags=["study"])


@router.post("/sessions", response_model=StudySessionResponse)
def record_session(
    payload: StudySessionRequest,
    authorization: str | None = Header(default=None),
) -> StudySessionResponse:
    check_profile(payload.profile_id, authorization)
    return study_controller.record(payload)


@router.get("/{profile_id}", response_model=StudyStatsResponse)
def get_stats(profile_id: str = Depends(guarded_profile)) -> StudyStatsResponse:
    return study_controller.stats_for(profile_id)
