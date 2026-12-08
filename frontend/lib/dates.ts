import { currentLanguage } from "@/lib/sign-language";

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const WEEKDAYS_FR = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"] as const;

/** short day names, monday first, in the language the site is showing */
export function weekdayLabels(): readonly string[] {
  return currentLanguage() === "lsf" ? WEEKDAYS_FR : WEEKDAYS;
}

export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(key: string, n: number): string {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export function daysBetween(fromKey: string, toKey: string): number {
  const ms = parseDay(toKey).getTime() - parseDay(fromKey).getTime();
  return Math.round(ms / 86_400_000);
}

// monday = 0, matching the backend's weekday numbering
export function weekdayIndex(key: string): number {
  return (parseDay(key).getDay() + 6) % 7;
}

export function tzOffsetMinutes(): number {
  return -new Date().getTimezoneOffset();
}

export function shortDate(key: string): string {
  return parseDay(key).toLocaleDateString(currentLanguage() === "lsf" ? "fr-FR" : undefined, { day: "numeric", month: "short" });
}

export function formatMinutes(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest ? `${h}h ${rest}m` : `${h}h`;
}
