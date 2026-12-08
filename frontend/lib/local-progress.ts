import type { ProgressPayload, ProgressPostResult, ProgressSummary } from "@/services/api";
import { addDays, dayKey } from "./dates";

// same rules the api uses, so the numbers line up when writes come back
const XP_PER_STEP = 10;
const XP_PER_ROUTINE = 50;
const XP_PERFECT_BONUS = 20;
const PERFECT = 0.95;

const levelFor = (xp: number) => Math.floor(Math.sqrt(Math.max(xp, 0) / 50));
const xpForLevel = (level: number) => level * level * 50;

function emptySummary(profileId: string): ProgressSummary {
  return {
    profile_id: profileId,
    total_attempts: 0,
    successes: 0,
    avg_accuracy: 0,
    best_accuracy: 0,
    routines_completed: [],
    current_streak: 0,
    longest_streak: 0,
    last_active_date: null,
    total_xp: 0,
    level: 0,
    xp_into_level: 0,
    xp_to_next_level: 50,
    achievements: [],
    daily_goal: { target: 3, progress: 0, date: dayKey() },
    streak_days: 0,
  };
}

/** scores a finished step on the device when the server isn't taking writes */
export function localProgressResult(
  previous: ProgressSummary | null,
  payload: ProgressPayload,
): ProgressPostResult {
  const base = previous ?? emptySummary(payload.profileId);
  const today = dayKey();
  const yesterday = addDays(today, -1);

  let gained = payload.succeeded ? XP_PER_STEP : 0;
  if (payload.succeeded && payload.accuracy >= PERFECT) gained += XP_PERFECT_BONUS;
  if (payload.completedRoutine) gained += XP_PER_ROUTINE;

  const totalXp = base.total_xp + gained;
  const level = levelFor(totalXp);
  const floor = xpForLevel(level);

  const streak =
    base.last_active_date === today
      ? Math.max(base.current_streak, 1)
      : base.last_active_date === yesterday
        ? base.current_streak + 1
        : 1;

  const attempts = base.total_attempts + 1;
  const goal = base.daily_goal;
  const daily =
    goal && goal.date === today
      ? { ...goal, progress: goal.progress + (payload.succeeded ? 1 : 0) }
      : { target: goal?.target ?? 3, progress: payload.succeeded ? 1 : 0, date: today };

  const summary: ProgressSummary = {
    ...base,
    total_attempts: attempts,
    successes: base.successes + (payload.succeeded ? 1 : 0),
    avg_accuracy: (base.avg_accuracy * base.total_attempts + payload.accuracy) / attempts,
    best_accuracy: Math.max(base.best_accuracy, payload.accuracy),
    routines_completed:
      payload.completedRoutine && !base.routines_completed.includes(payload.routineId)
        ? [...base.routines_completed, payload.routineId]
        : base.routines_completed,
    sign_best:
      payload.succeeded
        ? { ...(base.sign_best ?? {}), [payload.gestureId]: Math.max(base.sign_best?.[payload.gestureId] ?? 0, payload.accuracy) }
        : base.sign_best,
    current_streak: streak,
    streak_days: streak,
    longest_streak: Math.max(base.longest_streak, streak),
    last_active_date: today,
    total_xp: totalXp,
    level,
    xp_into_level: totalXp - floor,
    xp_to_next_level: Math.max(xpForLevel(level + 1) - floor, 1),
    daily_goal: daily,
    xp_by_day: { ...(base.xp_by_day ?? {}), [today]: (base.xp_by_day?.[today] ?? 0) + gained },
  };

  return { summary, xp_gained: gained, new_achievements: [], leveled_up: level > base.level };
}
