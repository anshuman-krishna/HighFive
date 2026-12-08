import { weekdayLabels, addDays, weekdayIndex } from "@/lib/dates";
import type { FocusArea, PlanInput, SkillLevel } from "@/services/goals";

export const FOCUS_OPTIONS: { value: FocusArea; label: string }[] = [
  { value: "alphabet", label: "the alphabet" },
  { value: "everyday", label: "everyday words" },
  { value: "family", label: "family & people" },
  { value: "feelings", label: "feelings" },
  { value: "safety", label: "safety & needs" },
  { value: "conversation", label: "small talk" },
];

export const LEVEL_OPTIONS: { value: SkillLevel; label: string; detail: string }[] = [
  { value: "new", label: "brand new", detail: "never signed before, or only a wave." },
  { value: "some", label: "a few signs", detail: "know some words and maybe a few letters." },
  { value: "comfortable", label: "getting there", detail: "can hold a short, slow chat." },
];

export const HEADLINE_IDEAS = [
  "talk with my cousin at dinner",
  "fingerspell without looking",
  "order a coffee in sign",
  "read my kid a bedtime story",
];

export function minutesCaption(m: number): string {
  if (m <= 5) return "a quick one";
  if (m <= 15) return "about a coffee break";
  if (m <= 30) return "a proper session";
  if (m <= 60) return "deep practice";
  return "seriously committed";
}

export function accuracyCaption(a: number): string {
  if (a < 70) return "roughly right, still readable";
  if (a < 85) return "clear enough to be understood";
  if (a < 95) return "crisp, confident shapes";
  return "close to textbook";
}

export function weekdaysLabel(days: number[]): string {
  const sorted = [...days].sort();
  if (sorted.length === 7) return "every day";
  if (sorted.join() === "0,1,2,3,4") return "weekdays";
  if (sorted.join() === "5,6") return "weekends";
  if (sorted.length === 0) return "no days yet";
  return sorted.map((d) => weekdayLabels()[d]).join(", ");
}

export function planEnd(plan: Pick<PlanInput, "start_date" | "plan_days">): string {
  return addDays(plan.start_date, plan.plan_days - 1);
}

export function sessionsInPlan(plan: Pick<PlanInput, "start_date" | "plan_days" | "practice_days">): number {
  const days = new Set(plan.practice_days);
  let count = 0;
  for (let i = 0; i < plan.plan_days; i += 1) {
    if (days.has(weekdayIndex(addDays(plan.start_date, i)))) count += 1;
  }
  return count;
}

export function sessionsUntil(
  plan: Pick<PlanInput, "start_date" | "plan_days" | "practice_days">,
  today: string,
): number {
  const days = new Set(plan.practice_days);
  let count = 0;
  for (let i = 0; i < plan.plan_days; i += 1) {
    const d = addDays(plan.start_date, i);
    if (d > today) break;
    if (days.has(weekdayIndex(d))) count += 1;
  }
  return count;
}
