from __future__ import annotations

import numpy as np

LANDMARK_COUNT = 21


def _as_array(landmarks: list[list[float]] | np.ndarray) -> np.ndarray:
    arr = np.asarray(landmarks, dtype=np.float32)
    if arr.ndim != 2 or arr.shape != (LANDMARK_COUNT, 3):
        raise ValueError(f"expected ({LANDMARK_COUNT}, 3) landmarks, got {arr.shape}")
    return arr


def normalize_landmarks(landmarks: list[list[float]] | np.ndarray) -> np.ndarray:
    pts = _as_array(landmarks)
    wrist = pts[0]
    centered = pts - wrist

    palm_span = float(np.linalg.norm(centered[9]))
    if palm_span < 1e-6:
        return centered
    return centered / palm_span


def to_vector(normalized: np.ndarray) -> np.ndarray:
    return normalized.reshape(-1).astype(np.float32)


def mirror_horizontal(landmarks: np.ndarray) -> np.ndarray:
    flipped = landmarks.copy()
    flipped[:, 0] *= -1.0
    return flipped
