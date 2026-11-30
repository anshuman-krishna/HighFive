from __future__ import annotations

from datetime import date, datetime, timezone
from enum import Enum

from pydantic import BaseModel, Field


class FocusArea(str, Enum):
    alphabet = "alphabet"
    everyday = "everyday"
    family = "family"
    feelings = "feelings"
    safety = "safety"
    conversation = "conversation"


class SkillLevel(str, Enum):
    new = "new"
    some = "some"
    comfortable = "comfortable"


class LearningPlan(BaseModel):
    profile_id: str
    headline: str
    motivation: str = ""
    focus_areas: list[FocusArea]
    level: SkillLevel
    daily_minutes: int
    target_accuracy: int
    signs_per_day: int
    plan_days: int
    practice_days: list[int]
    start_date: date
    reminder_time: str | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PracticeDay(BaseModel):
    date: date
    seconds: int


class GoalSnapshot(BaseModel):
    profile_id: str
    plan: LearningPlan | None
    today: date
    seconds_today: int
    day_of_plan: int
    days_practiced: int
    history: list[PracticeDay]
