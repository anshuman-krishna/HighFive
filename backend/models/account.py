from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum

from pydantic import BaseModel, Field

from models.profile import AgeGroup


class AccountRole(str, Enum):
    learner = "learner"
    parent = "parent"
    educator = "educator"


class Account(BaseModel):
    id: str
    email: str
    display_name: str
    role: AccountRole
    age_group: AgeGroup
    organisation: str | None = None
    profile_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
