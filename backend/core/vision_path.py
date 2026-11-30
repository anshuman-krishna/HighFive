import sys
from pathlib import Path

# vision is a sibling folder, not an installed package, so put the repo root on sys.path
_REPO_ROOT = Path(__file__).resolve().parents[2]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
