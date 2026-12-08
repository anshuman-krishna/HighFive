from __future__ import annotations

import numpy as np


# references are wrist-centred with palm span scaled to 1, keep in sync with frontend/modules/mirror/gestures.ts
_FINGER_BASE_X: tuple[float, float, float, float] = (-0.22, 0.00, 0.22, 0.40)

_THUMB_STATES: dict[str, list[list[float]]] = {
    "side":         [[-0.25, -0.15, 0.00], [-0.55, -0.30, -0.02], [-0.75, -0.50, -0.04], [-0.90, -0.70, -0.06]],
    "across":       [[-0.20, -0.20, 0.00], [-0.10, -0.40, -0.05], [0.00, -0.50, -0.10],  [0.10, -0.60, -0.15]],
    "up":           [[-0.20, -0.25, 0.00], [-0.15, -0.55, -0.02], [-0.12, -0.80, -0.02], [-0.10, -1.00, -0.02]],
    "between":      [[-0.20, -0.30, 0.00], [-0.15, -0.55, -0.05], [-0.10, -0.75, -0.05], [-0.08, -0.90, -0.05]],
    "pinch_index":  [[-0.20, -0.25, 0.00], [-0.25, -0.50, -0.10], [-0.25, -0.75, -0.15], [-0.22, -0.90, -0.20]],
    "touch_middle": [[-0.15, -0.35, -0.02], [-0.05, -0.60, -0.05], [0.05, -0.80, -0.10],  [0.15, -0.95, -0.12]],
    "corner":       [[-0.30, -0.20, 0.00], [-0.55, -0.30, -0.02], [-0.75, -0.40, -0.04], [-0.95, -0.55, -0.06]],
    "inline":       [[-0.20, -0.20, 0.00], [-0.35, -0.30, -0.02], [-0.45, -0.50, -0.04], [-0.50, -0.70, -0.06]],
}


def _finger(base_x: float, state: str) -> list[list[float]]:
    if state == "ext":
        return [
            [base_x, -0.95, 0.00],
            [base_x, -1.30, 0.00],
            [base_x, -1.55, 0.00],
            [base_x, -1.75, 0.00],
        ]
    if state == "half":
        return [
            [base_x, -0.95, 0.00],
            [base_x, -1.20, -0.10],
            [base_x, -1.20, -0.30],
            [base_x, -1.10, -0.40],
        ]
    if state == "fold":
        return [
            [base_x, -0.95, 0.00],
            [base_x, -1.10, -0.10],
            [base_x, -1.00, -0.25],
            [base_x, -0.85, -0.30],
        ]
    if state == "tip_in":
        return [
            [base_x, -0.95, 0.00],
            [base_x, -1.25, -0.05],
            [base_x * 0.5, -1.40, -0.15],
            [0.00, -1.50, -0.20],
        ]
    if state == "bent_tip":
        return [
            [base_x, -0.95, 0.00],
            [base_x, -1.25, 0.00],
            [base_x * 1.1, -1.45, -0.10],
            [base_x * 1.2, -1.50, -0.20],
        ]
    raise ValueError(f"unknown finger state: {state}")


def _build(
    thumb: str,
    fingers: tuple[str, str, str, str],
    *,
    z_shift: float = 0.0,
) -> np.ndarray:
    pts: list[list[float]] = [[0.0, 0.0, 0.0]]
    pts.extend([p[:] for p in _THUMB_STATES[thumb]])
    for base_x, state in zip(_FINGER_BASE_X, fingers):
        pts.extend(_finger(base_x, state))
    arr = np.array(pts, dtype=np.float32)
    if z_shift != 0.0:
        arr[1:, 2] += z_shift
    return arr


GESTURES: dict[str, np.ndarray] = {
    "hello":     _build("side",         ("ext",      "ext",      "ext",      "ext")),
    "thank_you": _build("side",         ("ext",      "ext",      "ext",      "ext"),      z_shift=-0.35),
    "please":    _build("side",         ("half",     "half",     "half",     "half")),
    "sorry":     _build("across",       ("fold",     "fold",     "fold",     "fold")),
    "water":     _build("across",       ("ext",      "ext",      "ext",      "fold")),
    "food":      _build("pinch_index",  ("tip_in",   "tip_in",   "tip_in",   "tip_in")),
    "help":      _build("up",           ("fold",     "fold",     "fold",     "fold")),
    "stop":      _build("inline",       ("ext",      "ext",      "ext",      "ext"),      z_shift=0.35),
    "yes":       _build("across",       ("fold",     "fold",     "fold",     "fold"),     z_shift=0.20),
    "no":        _build("touch_middle", ("ext",      "ext",      "fold",     "fold")),
    "bathroom":  _build("between",      ("fold",     "fold",     "fold",     "fold")),
    "pain":      _build("across",       ("ext",      "fold",     "fold",     "fold")),
    "tired":     _build("across",       ("bent_tip", "bent_tip", "bent_tip", "bent_tip")),
    "play":      _build("corner",       ("fold",     "fold",     "fold",     "ext")),
    "sleep":     _build("inline",       ("half",     "half",     "half",     "half"),     z_shift=-0.25),
    "drink":     _build("side",         ("half",     "half",     "fold",     "fold"),     z_shift=0.15),
    "eat":       _build("inline",       ("half",     "half",     "half",     "half")),
    "friend":    _build("across",       ("ext",      "fold",     "fold",     "fold"),     z_shift=-0.15),
    "family":    _build("pinch_index",  ("fold",     "fold",     "fold",     "fold"),     z_shift=0.10),
    "doctor":    _build("touch_middle", ("ext",      "fold",     "fold",     "fold"),     z_shift=0.15),
    "school":    _build("side",         ("ext",      "ext",      "ext",      "ext"),      z_shift=0.15),
    "home":      _build("pinch_index",  ("tip_in",   "tip_in",   "tip_in",   "tip_in"),   z_shift=0.15),
    "wait":      _build("side",         ("half",     "half",     "half",     "half"),     z_shift=0.20),
    "come":      _build("across",       ("ext",      "fold",     "fold",     "fold"),     z_shift=0.25),
    "go":        _build("up",           ("ext",      "fold",     "fold",     "fold")),
    "more":      _build("pinch_index",  ("tip_in",   "tip_in",   "tip_in",   "tip_in"),   z_shift=-0.15),
    "finished":  _build("side",         ("ext",      "ext",      "ext",      "ext"),      z_shift=-0.15),
    "happy":     _build("side",         ("ext",      "ext",      "ext",      "ext"),      z_shift=0.30),
    "sad":       _build("across",       ("ext",      "ext",      "ext",      "ext"),      z_shift=-0.20),
    "angry":     _build("across",       ("bent_tip", "bent_tip", "bent_tip", "bent_tip"), z_shift=0.20),
    "scared":    _build("across",       ("bent_tip", "bent_tip", "bent_tip", "bent_tip"), z_shift=-0.20),
    "love":      _build("across",       ("fold",     "fold",     "fold",     "fold"),     z_shift=-0.20),
    "good":      _build("inline",       ("ext",      "ext",      "ext",      "ext")),
    "bad":       _build("inline",       ("ext",      "ext",      "ext",      "ext"),      z_shift=-0.35),
    "want":      _build("side",         ("bent_tip", "bent_tip", "bent_tip", "bent_tip")),
    "like":      _build("touch_middle", ("fold",     "ext",      "fold",     "fold")),
    "mom":       _build("corner",       ("ext",      "ext",      "ext",      "ext")),
    "dad":       _build("corner",       ("ext",      "ext",      "ext",      "ext"),      z_shift=0.25),
    "baby":      _build("inline",       ("fold",     "fold",     "fold",     "fold")),
    "book":      _build("between",      ("ext",      "ext",      "ext",      "ext")),
    "ball":      _build("pinch_index",  ("half",     "half",     "half",     "half")),
    "music":     _build("inline",       ("ext",      "ext",      "ext",      "ext"),      z_shift=-0.15),
    "hot":       _build("up",           ("bent_tip", "bent_tip", "bent_tip", "bent_tip")),
    "cold":      _build("up",           ("fold",     "fold",     "fold",     "fold"),     z_shift=0.25),
    "where":     _build("up",           ("ext",      "fold",     "fold",     "fold"),     z_shift=0.30),
    "name":      _build("inline",       ("ext",      "ext",      "fold",     "fold"),     z_shift=0.10),
    "again":     _build("touch_middle", ("half",     "half",     "half",     "half")),
    "now":       _build("up",           ("half",     "half",     "half",     "half")),
    "today":     _build("up",           ("half",     "half",     "half",     "half"),     z_shift=0.25),
    "night":     _build("corner",       ("half",     "half",     "half",     "half")),
    "morning":   _build("corner",       ("ext",      "ext",      "fold",     "fold")),
    "dog":       _build("touch_middle", ("bent_tip", "bent_tip", "bent_tip", "bent_tip")),
    "cat":       _build("pinch_index",  ("ext",      "ext",      "fold",     "fold")),
    "fish":      _build("inline",       ("half",     "half",     "half",     "half"),     z_shift=0.20),
    "sun":       _build("up",           ("ext",      "ext",      "ext",      "ext")),
    "rain":      _build("between",      ("half",     "half",     "half",     "half")),
    "car":       _build("across",       ("fold",     "fold",     "fold",     "fold"),     z_shift=0.30),
    "open":      _build("between",      ("ext",      "ext",      "ext",      "ext"),      z_shift=0.20),
    "big":       _build("corner",       ("fold",     "fold",     "fold",     "fold")),
    "small":     _build("corner",       ("fold",     "fold",     "fold",     "fold"),     z_shift=0.20),
    "letter_a":  _build("up",           ("fold",     "fold",     "fold",     "fold"),     z_shift=-0.10),
    "letter_b":  _build("across",       ("ext",      "ext",      "ext",      "ext")),
    "letter_c":  _build("side",         ("half",     "half",     "half",     "half"),     z_shift=-0.10),
    "letter_d":  _build("pinch_index",  ("ext",      "fold",     "fold",     "fold")),
    "letter_e":  _build("across",       ("fold",     "fold",     "fold",     "fold"),     z_shift=-0.10),
    "letter_f":  _build("pinch_index",  ("fold",     "ext",      "ext",      "ext")),
    "letter_g":  _build("up",           ("ext",      "fold",     "fold",     "fold"),     z_shift=0.20),
    "letter_h":  _build("inline",       ("ext",      "ext",      "fold",     "fold")),
    "letter_i":  _build("across",       ("fold",     "fold",     "fold",     "ext")),
    "letter_j":  _build("across",       ("fold",     "fold",     "fold",     "ext"),      z_shift=0.15),
    "letter_k":  _build("between",      ("ext",      "half",     "fold",     "fold")),
    "letter_l":  _build("up",           ("ext",      "fold",     "fold",     "fold"),     z_shift=-0.05),
    "letter_m":  _build("between",      ("fold",     "fold",     "fold",     "fold"),     z_shift=0.10),
    "letter_n":  _build("between",      ("fold",     "fold",     "fold",     "fold"),     z_shift=-0.10),
    "letter_o":  _build("pinch_index",  ("tip_in",   "tip_in",   "tip_in",   "tip_in"),   z_shift=0.05),
    "letter_p":  _build("between",      ("ext",      "half",     "fold",     "fold"),     z_shift=-0.25),
    "letter_q":  _build("up",           ("ext",      "fold",     "fold",     "fold"),     z_shift=-0.20),
    "letter_r":  _build("across",       ("ext",      "half",     "fold",     "fold")),
    "letter_s":  _build("across",       ("fold",     "fold",     "fold",     "fold"),     z_shift=0.10),
    "letter_t":  _build("between",      ("fold",     "fold",     "fold",     "fold"),     z_shift=0.25),
    "letter_u":  _build("across",       ("ext",      "ext",      "fold",     "fold")),
    "letter_v":  _build("across",       ("ext",      "ext",      "fold",     "fold"),     z_shift=0.15),
    "letter_w":  _build("across",       ("ext",      "ext",      "ext",      "fold"),     z_shift=0.10),
    "letter_x":  _build("across",       ("bent_tip", "fold",     "fold",     "fold")),
    "letter_y":  _build("corner",       ("fold",     "fold",     "fold",     "ext"),      z_shift=0.05),
    "letter_z":  _build("across",       ("ext",      "fold",     "fold",     "fold"),     z_shift=0.05),
    "boy": _build("pinch_index", ("half", "half", "half", "half"), z_shift=0.20),
    "girl": _build("up", ("fold", "fold", "fold", "fold"), z_shift=-0.25),
    "man": _build("side", ("ext", "ext", "ext", "ext"), z_shift=-0.25),
    "woman": _build("corner", ("ext", "ext", "ext", "ext"), z_shift=-0.15),
    "brother": _build("up", ("ext", "fold", "fold", "fold"), z_shift=0.15),
    "sister": _build("up", ("ext", "fold", "fold", "fold"), z_shift=-0.30),
    "grandma": _build("corner", ("ext", "ext", "ext", "ext"), z_shift=-0.30),
    "grandpa": _build("corner", ("ext", "ext", "ext", "ext"), z_shift=0.35),
    "teacher": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=0.30),
    "me": _build("across", ("ext", "fold", "fold", "fold"), z_shift=-0.30),
    "you": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.35),
    "we": _build("across", ("ext", "fold", "fold", "fold"), z_shift=-0.05),
    "who": _build("up", ("bent_tip", "fold", "fold", "fold")),
    "what": _build("side", ("half", "half", "half", "half"), z_shift=-0.20),
    "when": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.10),
    "why": _build("corner", ("fold", "fold", "fold", "ext"), z_shift=-0.15),
    "how": _build("across", ("half", "half", "half", "half"), z_shift=0.15),
    "excited": _build("side", ("ext", "half", "ext", "ext")),
    "proud": _build("up", ("fold", "fold", "fold", "fold"), z_shift=0.08),
    "sick": _build("side", ("ext", "half", "ext", "ext"), z_shift=0.20),
    "bored": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.20),
    "nervous": _build("side", ("half", "half", "half", "half"), z_shift=0.30),
    "calm": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=0.15),
    "surprised": _build("pinch_index", ("fold", "fold", "fold", "fold"), z_shift=-0.20),
    "milk": _build("side", ("fold", "fold", "fold", "fold")),
    "apple": _build("across", ("bent_tip", "fold", "fold", "fold"), z_shift=0.20),
    "cookie": _build("touch_middle", ("bent_tip", "bent_tip", "bent_tip", "bent_tip"), z_shift=0.20),
    "pizza": _build("across", ("bent_tip", "bent_tip", "fold", "fold")),
    "juice": _build("across", ("fold", "fold", "fold", "ext"), z_shift=-0.15),
    "bread": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=0.25),
    "candy": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.12),
    "red": _build("across", ("ext", "fold", "fold", "fold"), z_shift=-0.22),
    "blue": _build("across", ("ext", "ext", "ext", "ext"), z_shift=0.20),
    "green": _build("up", ("ext", "fold", "fold", "fold"), z_shift=0.25),
    "yellow": _build("corner", ("fold", "fold", "fold", "ext"), z_shift=0.20),
    "purple": _build("between", ("ext", "half", "fold", "fold"), z_shift=-0.10),
    "color_orange": _build("across", ("fold", "fold", "fold", "fold"), z_shift=0.15),
    "black": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.30),
    "white": _build("side", ("ext", "ext", "ext", "ext"), z_shift=-0.30),
    "pink": _build("between", ("ext", "half", "fold", "fold"), z_shift=0.15),
    "brown": _build("across", ("ext", "ext", "ext", "ext"), z_shift=-0.12),
    "learn": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=0.25),
    "work": _build("across", ("fold", "fold", "fold", "fold"), z_shift=-0.30),
    "know": _build("side", ("ext", "ext", "ext", "ext"), z_shift=0.10),
    "think": _build("across", ("ext", "fold", "fold", "fold"), z_shift=-0.25),
    "understand": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.08),
    "see": _build("across", ("ext", "ext", "fold", "fold"), z_shift=0.25),
    "sign": _build("across", ("ext", "fold", "fold", "fold"), z_shift=-0.35),
    "read": _build("across", ("ext", "ext", "fold", "fold"), z_shift=-0.15),
    "write": _build("pinch_index", ("fold", "fold", "fold", "fold"), z_shift=-0.15),
    "walk": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=0.30),
    "run": _build("up", ("ext", "fold", "fold", "fold"), z_shift=-0.15),
    "give": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=-0.25),
    "make": _build("across", ("fold", "fold", "fold", "fold"), z_shift=-0.25),
    "need": _build("across", ("bent_tip", "fold", "fold", "fold"), z_shift=-0.20),
    "store": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=0.35),
    "hospital": _build("inline", ("ext", "ext", "fold", "fold"), z_shift=-0.15),
    "park": _build("between", ("ext", "half", "fold", "fold"), z_shift=0.30),
    "library": _build("up", ("ext", "fold", "fold", "fold"), z_shift=0.35),
    "restaurant": _build("across", ("ext", "half", "fold", "fold"), z_shift=0.20),
    "tomorrow": _build("up", ("fold", "fold", "fold", "fold"), z_shift=-0.30),
    "yesterday": _build("corner", ("fold", "fold", "fold", "ext"), z_shift=-0.25),
    "week": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.18),
    "later": _build("up", ("ext", "fold", "fold", "fold"), z_shift=0.10),
    "afternoon": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=-0.25),
    "bird": _build("pinch_index", ("fold", "fold", "fold", "fold"), z_shift=0.25),
    "horse": _build("between", ("ext", "ext", "fold", "fold")),
    "cow": _build("corner", ("fold", "fold", "fold", "ext"), z_shift=0.30),
    "bear": _build("across", ("bent_tip", "bent_tip", "bent_tip", "bent_tip"), z_shift=0.35),
    "rabbit": _build("across", ("ext", "ext", "fold", "fold"), z_shift=-0.30),
    "monkey": _build("side", ("bent_tip", "bent_tip", "bent_tip", "bent_tip"), z_shift=0.20),
    "elephant": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=-0.28),
    "snow": _build("side", ("half", "half", "half", "half"), z_shift=-0.30),
    "wind": _build("side", ("ext", "ext", "ext", "ext"), z_shift=0.35),
    "tree": _build("corner", ("ext", "ext", "ext", "ext"), z_shift=0.10),
    "flower": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=-0.35),
    "welcome": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=0.08),
    "excuse_me": _build("inline", ("half", "half", "half", "half"), z_shift=0.30),
    "nice_to_meet": _build("inline", ("ext", "ext", "ext", "ext"), z_shift=-0.08),
    "phone": _build("corner", ("fold", "fold", "fold", "ext"), z_shift=-0.32),
    "computer": _build("side", ("half", "half", "half", "half"), z_shift=-0.15),
    "shoes": _build("across", ("fold", "fold", "fold", "fold"), z_shift=0.35),
    "clothes": _build("side", ("ext", "ext", "ext", "ext"), z_shift=0.20),
    "careful": _build("between", ("ext", "half", "fold", "fold"), z_shift=0.10),
    "police": _build("side", ("half", "half", "half", "half"), z_shift=0.35),
    "fire": _build("up", ("ext", "ext", "ext", "ext"), z_shift=0.20),
    "lost": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=-0.05),
    "call": _build("corner", ("fold", "fold", "fold", "ext"), z_shift=0.15),
    "num_0": _build("pinch_index", ("tip_in", "tip_in", "tip_in", "tip_in"), z_shift=0.20),
    "num_1": _build("across", ("ext", "fold", "fold", "fold"), z_shift=0.32),
    "num_2": _build("across", ("ext", "ext", "fold", "fold"), z_shift=0.30),
    "num_3": _build("side", ("ext", "ext", "fold", "fold")),
    "num_4": _build("across", ("ext", "ext", "ext", "ext"), z_shift=0.25),
    "num_5": _build("side", ("ext", "ext", "ext", "ext"), z_shift=0.25),
    "num_6": _build("across", ("ext", "ext", "ext", "fold"), z_shift=-0.25),
    "num_7": _build("across", ("ext", "ext", "fold", "ext")),
    "num_8": _build("touch_middle", ("ext", "fold", "ext", "ext")),
    "num_9": _build("pinch_index", ("fold", "ext", "ext", "ext"), z_shift=0.20),
    "num_10": _build("up", ("fold", "fold", "fold", "fold"), z_shift=0.35),
}


# signs made with both hands, as (lead hand, base hand) shapes from the catalogue
# above; keep in sync with frontend/modules/mirror/signs.ts
TWO_HAND_SIGNS: dict[str, tuple[str, str]] = {
    "both_book": ("letter_b", "letter_b"),
    "both_more": ("more", "more"),
    "both_school": ("school", "letter_b"),
    "both_help": ("help", "letter_b"),
    "both_friend": ("letter_x", "letter_x"),
    "both_play": ("play", "play"),
    "both_finished": ("finished", "finished"),
    "both_love": ("letter_s", "letter_s"),
    "both_big": ("letter_l", "letter_l"),
    "both_open": ("open", "open"),
    "both_name": ("letter_h", "letter_h"),
    "both_family": ("letter_f", "letter_f"),
    "both_want": ("want", "want"),
    "both_scared": ("scared", "scared"),
    "both_rain": ("rain", "rain"),
    "both_cold": ("cold", "cold"),
    "both_car": ("letter_a", "letter_a"),
    "both_again": ("again", "letter_b"),
    "both_doctor": ("doctor", "letter_b"),
    "both_night": ("night", "letter_b"),
    "both_baby": ("baby", "baby"),
    "both_ball": ("ball", "ball"),
    "both_now": ("now", "now"),
    "both_house": ("letter_b", "letter_b"),
    "both_work": ("work", "letter_s"),
    "both_shoes": ("shoes", "shoes"),
    "both_bread": ("bread", "letter_b"),
    "both_cookie": ("cookie", "letter_b"),
    "both_read": ("read", "letter_b"),
    "both_write": ("write", "letter_b"),
    "both_walk": ("walk", "walk"),
    "both_store": ("store", "store"),
    "both_snow": ("snow", "snow"),
    "both_excited": ("excited", "excited"),
    "both_week": ("week", "letter_b"),
    "both_tree": ("tree", "letter_b"),
    "both_bear": ("bear", "bear"),
    "both_nervous": ("nervous", "nervous"),
    "both_sign": ("sign", "sign"),
}

SIGN_IDS: frozenset[str] = frozenset(GESTURES) | frozenset(TWO_HAND_SIGNS)


def get_reference(gesture_id: str) -> np.ndarray:
    """Shape for one hand; a two-hand sign answers with its lead hand."""
    if gesture_id in TWO_HAND_SIGNS:
        return GESTURES[TWO_HAND_SIGNS[gesture_id][0]]
    try:
        return GESTURES[gesture_id]
    except KeyError as exc:
        raise KeyError(f"no reference gesture registered for '{gesture_id}'") from exc
