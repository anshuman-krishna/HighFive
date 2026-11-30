from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum

from pydantic import BaseModel, Field


class Role(str, Enum):
    parent = "parent"
    child = "child"
    learner = "learner"
    educator = "educator"


class AgeGroup(str, Enum):
    early = "early"
    middle = "middle"
    teen = "teen"
    adult = "adult"


class User(BaseModel):
    id: str
    name: str
    role: Role
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Profile(BaseModel):
    id: str
    user_id: str
    display_name: str
    avatar: str
    age_group: AgeGroup = AgeGroup.middle
    role: Role = Role.child
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
