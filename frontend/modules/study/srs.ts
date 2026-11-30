export type StudyGrade = "again" | "good";

export type CardProgress = {
  box: number;
  due: number;
  seen: number;
};

export type StudyState = Record<string, CardProgress>;

// leitner boxes 0 to 3, a miss resets to 0, a hit moves up one box
export const MASTERED_BOX = 3;

const DAY_MS = 24 * 60 * 60 * 1000;
const INTERVALS_MS = [0, 1 * DAY_MS, 3 * DAY_MS, 7 * DAY_MS] as const;

const keyFor = (profileId: string | null) => `highfive.study.v1.${profileId ?? "anon"}`;

export function loadStudyState(profileId: string | null): StudyState {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(keyFor(profileId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StudyState;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveStudyState(profileId: string | null, state: StudyState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(keyFor(profileId), JSON.stringify(state));
  } catch {
  }
}

export function gradeCard(
  profileId: string | null,
  cardId: string,
  grade: StudyGrade,
): StudyState {
  const state = loadStudyState(profileId);
  const prev = state[cardId];
  const box = grade === "good" ? Math.min((prev?.box ?? 0) + 1, MASTERED_BOX) : 0;
  state[cardId] = {
    box,
    due: Date.now() + INTERVALS_MS[box],
    seen: (prev?.seen ?? 0) + 1,
  };
  saveStudyState(profileId, state);
  return state;
}

export type DeckProgress = {
  total: number;
  seen: number;
  mastered: number;
  due: number;
};

export function deckProgress(
  state: StudyState,
  cards: readonly { id: string }[],
): DeckProgress {
  const now = Date.now();
  let seen = 0;
  let mastered = 0;
  let due = 0;
  for (const card of cards) {
    const p = state[card.id];
    if (!p) {
      due += 1;
      continue;
    }
    seen += 1;
    if (p.box >= MASTERED_BOX) mastered += 1;
    if (p.due <= now) due += 1;
  }
  return { total: cards.length, seen, mastered, due };
}

export function buildQueue<T extends { id: string }>(
  cards: readonly T[],
  state: StudyState,
): T[] {
  const now = Date.now();
  const rank = (card: T) => {
    const p = state[card.id];
    if (!p || p.due <= now) return p?.box ?? -1;
    return MASTERED_BOX + 1;
  };
  return [...cards].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    return (state[a.id]?.due ?? 0) - (state[b.id]?.due ?? 0);
  });
}
