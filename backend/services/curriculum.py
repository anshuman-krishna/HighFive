"""The order lessons are met in on the learning path.

The site draws the path from frontend/modules/path/curriculum.ts; this copy
lets the demo household walk it in the same order. A test keeps the two in step.
"""

from __future__ import annotations

PATH_UNITS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("first-hellos", ("greet-family", "polite-pair", "ask-water", "yes-no-warmup", "basic-conversation", "good-or-bad")),
    (
        "around-the-house",
        ("at-home", "mealtime-hello-water", "snack-time", "house-tour", "morning-routine", "hot-and-cold", "bedtime-routine"),
    ),
    (
        "spell-it-out",
        (
            "alphabet-easy-five",
            "spell-hi",
            "alphabet-vowels",
            "spell-mom",
            "spell-dad",
            "spell-cat",
            "spell-dog",
            "spell-yes",
            "spell-sun",
            "spell-love",
            "spell-fox",
            "spell-zoo",
        ),
    ),
    ("how-i-feel", ("feelings-checkin", "big-feelings", "ask-for-it", "love-and-family")),
    ("people-and-places", ("greeting-tour", "school-day", "where-is-it", "come-and-go", "play-time", "ball-game", "story-time")),
    ("staying-safe", ("emergency-help", "safety-drill", "doctor-visit")),
    (
        "two-hands",
        (
            "book-club",
            "playground-pals",
            "family-hug",
            "rainy-day",
            "first-day",
            "check-up",
            "road-trip",
            "bedtime-story",
            "big-feelings-two-hands",
        ),
    ),
)

PATH_ORDER: tuple[str, ...] = tuple(lesson for _, lessons in PATH_UNITS for lesson in lessons)


def checkpoint_id(unit_id: str) -> str:
    return f"checkpoint-{unit_id}"
