from fastapi import APIRouter, Depends, Header, Query

from controllers.profile_controller import profile_controller
from core.ownership import check_user, guarded_profile
from views.profile_view import ProfileCreateRequest, ProfileListResponse, ProfileResponse

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("", response_model=ProfileListResponse)
def list_profiles(
    user_id: str | None = Query(default=None, max_length=64),
    authorization: str | None = Header(default=None),
) -> ProfileListResponse:
    check_user(user_id, authorization)
    return profile_controller.list(user_id)


@router.post("", response_model=ProfileResponse)
def create_profile(
    payload: ProfileCreateRequest,
    authorization: str | None = Header(default=None),
) -> ProfileResponse:
    check_user(payload.user_id, authorization)
    return profile_controller.create(payload)


@router.get("/{profile_id}", response_model=ProfileResponse)
def get_profile(profile_id: str = Depends(guarded_profile)) -> ProfileResponse:
    return profile_controller.get(profile_id)
