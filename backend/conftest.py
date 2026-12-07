import os
import sys
from pathlib import Path

# the suite exercises writes and logs in repeatedly, so switch off the
# deployment guards before any app module reads its settings
os.environ.setdefault("HIGHFIVE_READ_ONLY", "0")
os.environ.setdefault("HIGHFIVE_AUTH_RATE_LIMIT", "off")

# lets tests import the sibling vision package
_PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(_PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(_PROJECT_ROOT))
