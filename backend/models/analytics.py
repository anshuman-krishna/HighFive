from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class WeakGesture(BaseModel):
    gesture_id: str
    attempts: int
    successes: int
    success_rate: float
    avg_accuracy: float


class TrendPoint(BaseModel):
    gesture_id: str
    accuracy: float
    succeeded: bool
    at: datetime


class FingerHeat(BaseModel):
    finger: str
    misses: int
    share: float


class AnalyticsSnapshot(BaseModel):
    profile_id: str
    sample_size: int
    avg_accuracy: float
    success_rate: float
    weak_gestures: list[WeakGesture]
    trend: list[TrendPoint]
    finger_heat: list[FingerHeat]
    weakest_gesture_id: str | None
