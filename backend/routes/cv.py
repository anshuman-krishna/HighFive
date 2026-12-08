from fastapi import APIRouter, Header, Query

from controllers.cv_controller import cv_controller
from core.ownership import check_user
from views.cv_view import EvaluateRequest, EvaluateResponse, RecentResultsResponse

router = APIRouter(prefix="/cv", tags=["cv"])


@router.post("/evaluate", response_model=EvaluateResponse)
def evaluate_gesture(payload: EvaluateRequest) -> EvaluateResponse:
    return cv_controller.evaluate(payload)


@router.get("/results", response_model=RecentResultsResponse)
def recent_results(
    limit: int = Query(25, ge=1, le=200),
    user_id: str | None = Query(default=None, max_length=64),
    authorization: str | None = Header(default=None),
) -> RecentResultsResponse:
    check_user(user_id, authorization)
    return cv_controller.recent(limit=limit, user_id=user_id)
