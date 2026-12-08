import re
from pathlib import Path

from services.curriculum import PATH_ORDER, PATH_UNITS
from services.routine_service import _SEED

_TS = Path(__file__).resolve().parents[3] / "frontend" / "modules" / "path" / "curriculum.ts"


def _ts_units() -> list[tuple[str, list[str]]]:
    text = _TS.read_text()
    units = []
    for match in re.finditer(r'id: "([a-z0-9-]+)",\s*title:.*?lessons: \[(.*?)\]', text, re.S):
        units.append((match.group(1), re.findall(r'"([a-z0-9-]+)"', match.group(2))))
    return units


def test_path_matches_the_site():
    assert _ts_units() == [(unit, list(lessons)) for unit, lessons in PATH_UNITS]


def test_every_seed_routine_is_on_the_path_or_a_side_road():
    text = _TS.read_text()
    side = set(re.findall(r'\{ id: "([a-z0-9-]+)", after:', text))
    on_path = set(PATH_ORDER) | side
    assert {r.id for r in _SEED} == on_path


def test_no_lesson_appears_twice():
    assert len(PATH_ORDER) == len(set(PATH_ORDER))
