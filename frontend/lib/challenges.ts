import { addDays, parseDay } from "@/lib/dates";
import { weekOf } from "@/lib/rewards";

// bigger goals than the daily quests: one challenge a week, one a month,
// and a family quest everyone on the account works on together.

export type ChallengeInput = {
  xpByDay: Record<string, number> | undefined;
  starsGainedThisWeek: number;
  lessonsThisWeek: number;
};

type Weekly = { id: string; title: string; blurb: string; goal: number; reward: number; icon: string; read: (i: ChallengeInput, week: string) => number };

const WEEKLY: Weekly[] = [
  { id: "xp-400", title: "earn 400 xp", blurb: "any signing counts.", goal: 400, reward: 60, icon: "⚡", read: (i, w) => xpIn(i.xpByDay, w, 7) },
  { id: "days-5", title: "sign on 5 days", blurb: "a little most days beats a lot once.", goal: 5, reward: 70, icon: "📅", read: (i, w) => daysIn(i.xpByDay, w, 7) },
  { id: "xp-250", title: "earn 250 xp", blurb: "a gentle week.", goal: 250, reward: 45, icon: "🌱", read: (i, w) => xpIn(i.xpByDay, w, 7) },
  { id: "days-4", title: "sign on 4 days", blurb: "keep the habit warm.", goal: 4, reward: 55, icon: "🔥", read: (i, w) => daysIn(i.xpByDay, w, 7) },
];

export function weeklyChallenge(today: string) {
  const week = weekOf(today);
  const n = Math.floor(parseDay(week).getTime() / (7 * 86_400_000));
  const c = WEEKLY[((n % WEEKLY.length) + WEEKLY.length) % WEEKLY.length];
  return { ...c, key: `week:${week}:${c.id}`, week, ends: addDays(week, 7) };
}

const MONTH_NAMES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH_ICONS = ["❄️", "💌", "🌷", "🌦️", "🌼", "☀️", "🍉", "🌊", "🍎", "🎃", "🍂", "🎁"];

export function monthlyChallenge(today: string) {
  const d = parseDay(today);
  const first = `${today.slice(0, 7)}-01`;
  const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const goal = 18;
  return {
    key: `month:${today.slice(0, 7)}`,
    title: `${MONTH_NAMES[d.getMonth()]} badge`,
    blurb: `sign on ${goal} days this month to keep the ${MONTH_NAMES[d.getMonth()]} badge forever.`,
    goal,
    reward: 120,
    icon: MONTH_ICONS[d.getMonth()],
    month: MONTH_NAMES[d.getMonth()],
    read: (xp: Record<string, number> | undefined) => daysIn(xp, first, daysInMonth),
    daysLeft: daysInMonth - d.getDate(),
  };
}

export function familyQuest(today: string) {
  const week = weekOf(today);
  return { key: `family:${week}`, title: "family quest: 2,000 xp together", goal: 2000, reward: 80, week };
}

function xpIn(xp: Record<string, number> | undefined, from: string, days: number) {
  let sum = 0;
  for (let i = 0; i < days; i++) sum += Math.max(0, xp?.[addDays(from, i)] ?? 0);
  return sum;
}

function daysIn(xp: Record<string, number> | undefined, from: string, days: number) {
  let n = 0;
  for (let i = 0; i < days; i++) if ((xp?.[addDays(from, i)] ?? -1) >= 0) n++;
  return n;
}

export { xpIn };
