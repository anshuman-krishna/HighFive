import type { Tint } from "@/components/depth/Squircle3D";
import { signHint, signTitle } from "@/modules/mirror/signs";
import type { Routine } from "@/services/api";

export type Accessory = "party-hat" | "headphones" | "flower" | "cap" | "scarf" | "halo" | "crown";

export type Unit = {
  id: string;
  title: string;
  blurb: string;
  tint: Tint;
  /** the main road, in order */
  lessons: string[];
  /** optional detours that open once the lesson they hang off is done */
  side: { id: string; after: string }[];
  reward: { accessory: Accessory; name: string };
};

// keep the main-road order in step with backend/services/demo_data.py PATH_ORDER
export const UNITS: Unit[] = [
  {
    id: "first-hellos",
    title: "first hellos",
    blurb: "the signs people use every single day: hi, please, thank you, yes and no.",
    tint: "peri",
    lessons: ["greet-family", "polite-pair", "ask-water", "yes-no-warmup", "basic-conversation", "good-or-bad"],
    side: [],
    reward: { accessory: "party-hat", name: "party hat" },
  },
  {
    id: "around-the-house",
    title: "around the house",
    blurb: "food, drink, sleep and the little routines that fill a day at home.",
    tint: "mint",
    lessons: ["at-home", "mealtime-hello-water", "snack-time", "house-tour", "morning-routine", "hot-and-cold", "bedtime-routine"],
    side: [],
    reward: { accessory: "headphones", name: "headphones" },
  },
  {
    id: "spell-it-out",
    title: "spell it out",
    blurb: "fingerspelling, from your first letters to whole words. tricky pairs wait on the side roads.",
    tint: "sun",
    lessons: [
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
    ],
    side: [
      { id: "alphabet-pairs-mn", after: "spell-mom" },
      { id: "alphabet-pairs-kp", after: "spell-dog" },
      { id: "alphabet-pairs-gq", after: "spell-sun" },
      { id: "alphabet-pairs-uv", after: "spell-love" },
    ],
    reward: { accessory: "flower", name: "a flower" },
  },
  {
    id: "how-i-feel",
    title: "how i feel",
    blurb: "happy, sad, tired, hurting. saying how you feel, and asking for what you want.",
    tint: "lilac",
    lessons: ["feelings-checkin", "big-feelings", "ask-for-it", "love-and-family"],
    side: [],
    reward: { accessory: "scarf", name: "a cosy scarf" },
  },
  {
    id: "people-and-places",
    title: "people & places",
    blurb: "friends, school, home and play. getting around and finding things.",
    tint: "coral",
    lessons: ["greeting-tour", "school-day", "where-is-it", "come-and-go", "play-time", "ball-game", "story-time"],
    side: [],
    reward: { accessory: "cap", name: "a cap" },
  },
  {
    id: "staying-safe",
    title: "staying safe",
    blurb: "the signs that matter most when something's wrong: help, stop, pain, doctor.",
    tint: "mint",
    lessons: ["emergency-help", "safety-drill", "doctor-visit"],
    side: [],
    reward: { accessory: "halo", name: "a starry halo" },
  },
  {
    id: "two-hands",
    title: "two hands",
    blurb: "signs made with both hands together. the camera follows each one.",
    tint: "peri",
    lessons: [
      "book-club",
      "playground-pals",
      "family-hug",
      "rainy-day",
      "first-day",
      "check-up",
      "road-trip",
      "bedtime-story",
      "big-feelings-two-hands",
    ],
    side: [],
    reward: { accessory: "crown", name: "a crown" },
  },
];

export const PATH_ORDER: string[] = UNITS.flatMap((u) => u.lessons);

export type NodeKind = "lesson" | "side" | "checkpoint" | "milestone";
export type NodeState = "done" | "open" | "locked";

export type PathNode = {
  id: string;
  kind: NodeKind;
  unit: Unit;
  unitIndex: number;
  /** position along the main road, shared by side quests with their anchor */
  order: number;
  routine: Routine | null;
  state: NodeState;
  /** signs met here for the first time, and ones already seen earlier */
  newSigns: string[];
  reviewSigns: string[];
  /** what has to happen before this opens */
  needs: string | null;
};

export function checkpointId(unit: Unit) {
  return `checkpoint-${unit.id}`;
}
export function milestoneId(unit: Unit) {
  return `milestone-${unit.id}`;
}

/** five signs from across the unit, no repeats, as one last run-through */
export function checkpointRoutine(unit: Unit, byId: Map<string, Routine>): Routine {
  const signs: string[] = [];
  for (const id of [...unit.lessons, ...unit.side.map((s) => s.id)]) {
    for (const step of byId.get(id)?.steps ?? []) {
      if (!signs.includes(step.gesture_id)) signs.push(step.gesture_id);
    }
  }
  const pick: string[] = [];
  const count = Math.min(5, signs.length);
  for (let i = 0; i < count; i++) {
    const s = signs[Math.floor((i * signs.length) / count)];
    if (!pick.includes(s)) pick.push(s);
  }
  return {
    id: checkpointId(unit),
    name: `${unit.title}: checkpoint`,
    description: `five signs from across the unit, back to back. land them all to reach the milestone.`,
    scenario_tag: "checkpoint",
    steps: pick.map((g) => ({ gesture_id: g, prompt: `sign "${signTitle(g)}"`, hint: signHint(g) })),
  };
}

/**
 * walks the whole road in order and works out what's done, what's open and
 * what each stop teaches, given the lessons this learner has finished.
 */
export function buildPath(routines: Routine[], done: ReadonlySet<string>): PathNode[] {
  const byId = new Map(routines.map((r) => [r.id, r]));
  const seen = new Set<string>();
  const nodes: PathNode[] = [];
  let order = 0;
  let previousDone = true;
  let previousTitle: string | null = null;

  const signsOf = (routine: Routine | null) => {
    const fresh: string[] = [];
    const review: string[] = [];
    for (const step of routine?.steps ?? []) {
      const g = step.gesture_id;
      if (fresh.includes(g) || review.includes(g)) continue;
      (seen.has(g) ? review : fresh).push(g);
    }
    fresh.forEach((g) => seen.add(g));
    return { fresh, review };
  };

  UNITS.forEach((unit, unitIndex) => {
    for (const lessonId of unit.lessons) {
      const routine = byId.get(lessonId) ?? null;
      if (!routine) continue;
      const isDone = done.has(lessonId);
      const { fresh, review } = signsOf(routine);
      nodes.push({
        id: lessonId,
        kind: "lesson",
        unit,
        unitIndex,
        order: order++,
        routine,
        state: isDone ? "done" : previousDone ? "open" : "locked",
        newSigns: fresh,
        reviewSigns: review,
        needs: previousDone ? null : previousTitle ? `finish "${previousTitle}" first` : null,
      });
      for (const side of unit.side.filter((s) => s.after === lessonId)) {
        const sideRoutine = byId.get(side.id) ?? null;
        if (!sideRoutine) continue;
        const sideSigns = signsOf(sideRoutine);
        nodes.push({
          id: side.id,
          kind: "side",
          unit,
          unitIndex,
          order: order - 1,
          routine: sideRoutine,
          state: done.has(side.id) ? "done" : isDone ? "open" : "locked",
          newSigns: sideSigns.fresh,
          reviewSigns: sideSigns.review,
          needs: isDone ? null : `finish "${routine.name}" to open this side road`,
        });
      }
      previousDone = isDone;
      previousTitle = routine.name;
    }

    const allMain = unit.lessons.every((id) => done.has(id) || !byId.has(id));
    const cp = checkpointRoutine(unit, byId);
    const cpDone = done.has(cp.id);
    nodes.push({
      id: cp.id,
      kind: "checkpoint",
      unit,
      unitIndex,
      order: order++,
      routine: cp,
      state: cpDone ? "done" : allMain ? "open" : "locked",
      newSigns: [],
      reviewSigns: cp.steps.map((s) => s.gesture_id),
      needs: allMain ? null : `finish every lesson in "${unit.title}" first`,
    });
    nodes.push({
      id: milestoneId(unit),
      kind: "milestone",
      unit,
      unitIndex,
      order: order++,
      routine: null,
      state: cpDone ? "done" : "locked",
      newSigns: [],
      reviewSigns: [],
      needs: cpDone ? null : "pass the checkpoint to reach it",
    });
    previousDone = cpDone;
    previousTitle = cp.name;
  });

  return nodes;
}

/** the first stop on the main road that's open and not done yet */
export function currentNode(nodes: PathNode[]): PathNode | null {
  return nodes.find((n) => n.kind !== "side" && n.kind !== "milestone" && n.state === "open") ?? null;
}

export function unlockedAccessories(done: ReadonlySet<string>): Accessory[] {
  return UNITS.filter((u) => done.has(checkpointId(u))).map((u) => u.reward.accessory);
}

export const ACCESSORY_NAMES: Record<Accessory, string> = Object.fromEntries(
  UNITS.map((u) => [u.reward.accessory, u.reward.name]),
) as Record<Accessory, string>;
