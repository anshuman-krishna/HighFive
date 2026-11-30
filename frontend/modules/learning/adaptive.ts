export const HINT_AT_FAILS = 2;
export const SLOW_MODE_AT_FAILS = 4;
export const GHOST_AT_FAILS = 6;

export const DEMO_LOOP_MS = 3000;
export const DEMO_LOOP_SLOW_MS = 5000;

export const SUCCESS_ACCURACY_FLOOR = 0.50;
export const GREAT_ACCURACY = 0.70;
export const EXCELLENT_ACCURACY = 0.85;
export const SUCCESS_CONSECUTIVE = 5;
export const MAX_INCORRECT_FOR_PASS = 10;

export const SAMPLE_DEBOUNCE_MS = 200;

export type Quality = "good" | "great" | "excellent";

export function qualityFor(accuracy: number): Quality {
  if (accuracy >= EXCELLENT_ACCURACY) return "excellent";
  if (accuracy >= GREAT_ACCURACY) return "great";
  return "good";
}

export type Difficulty = "normal" | "hint" | "slow" | "ghost";

export function difficultyFor(fails: number): Difficulty {
  if (fails >= GHOST_AT_FAILS) return "ghost";
  if (fails >= SLOW_MODE_AT_FAILS) return "slow";
  if (fails >= HINT_AT_FAILS) return "hint";
  return "normal";
}

export function loopCadenceFor(difficulty: Difficulty): number {
  return difficulty === "slow" || difficulty === "ghost" ? DEMO_LOOP_SLOW_MS : DEMO_LOOP_MS;
}
