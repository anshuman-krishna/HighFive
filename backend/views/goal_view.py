from __future__ import annotations

import re
from datetime import date

from pydantic import BaseModel, Field, field_validator

from models.goal import FocusArea, GoalSnapshot, SkillLevel

_TIME = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


class PlanRequest(BaseModel):
    headline: str = Field(min_length=3, max_length=80)
    motivation: str = Field(default="", max_length=280)
    focus_areas: list[FocusArea] = Field(min_length=1, max_length=6)
    level: SkillLevel
    daily_minutes: int = Field(ge=5, le=90)
    target_accuracy: int = Field(ge=50, le=100)
    signs_per_day: int = Field(ge=1, le=50)
    plan_days: int = Field(ge=7, le=180)
    practice_days: list[int] = Field(min_length=1, max_length=7)
    start_date: date
    reminder_time: str | None = None

    @field_validator("headline", "motivation")
    @classmethod
    def _trim(cls, v: str) -> str:
        return v.strip()

    @field_validator("practice_days")
    @classmethod
    def _weekdays(cls, v: list[int]) -> list[int]:
        if any(d < 0 or d > 6 for d in v):
            raise ValueError("practice_days are weekday numbers 0 (mon) to 6 (sun)")
        return v

    @field_validator("reminder_time")
    @classmethod
    def _clock(cls, v: str | None) -> str | None:
        if v is not None and not _TIME.match(v):
            raise ValueError("reminder_time must be HH:MM")
        return v


class PracticeRequest(BaseModel):
    seconds: int = Field(ge=1, le=2 * 60 * 60)
    day: date | None = None
    tz_offset_minutes: int = Field(default=0, ge=-840, le=840)
    idempotency_key: str | None = Field(default=None, min_length=8, max_length=64)


class GoalResponse(BaseModel):
    goals: GoalSnapshot
