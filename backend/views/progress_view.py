from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, field_validator

from models.progress import Achievement, ProgressRecord, ProgressSummary


Band = Literal["correct", "partial", "incorrect"]


class ProgressCreateRequest(BaseModel):
    profile_id: str = Field(min_length=1, max_length=64)
    routine_id: str = Field(min_length=1, max_length=64)
    gesture_id: str = Field(min_length=1, max_length=64)
    accuracy: float = Field(ge=0.0, le=1.0)
    band: Band
    attempts: int = Field(ge=1, le=1000)
    succeeded: bool
    completed_routine: bool = False
    incorrect_points: list[int] = Field(default_factory=list, max_length=21)
    idempotency_key: str | None = Field(default=None, min_length=8, max_length=64)
    tz_offset_minutes: int = Field(default=0, ge=-840, le=840)

    @field_validator("incorrect_points")
    @classmethod
    def _bounded_indices(cls, v: list[int]) -> list[int]:
        for idx in v:
            if idx < 0 or idx > 20:
                raise ValueError("incorrect_points entries must be landmark indices 0..20")
        return v


class ProgressCreateResponse(BaseModel):
    record: ProgressRecord
    summary: ProgressSummary
    xp_gained: int = 0
    new_achievements: list[Achievement] = Field(default_factory=list)
    leveled_up: bool = False


class ProgressResponse(BaseModel):
    summary: ProgressSummary
    recent: list[ProgressRecord]


class DailyGoalUpdateRequest(BaseModel):
    target: int = Field(ge=1, le=50)


class DailyGoalUpdateResponse(BaseModel):
    summary: ProgressSummary
