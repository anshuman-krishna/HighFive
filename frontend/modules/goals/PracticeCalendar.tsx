"use client";

import { weekdayLabels, addDays, dayKey, formatMinutes, shortDate, weekdayIndex } from "@/lib/dates";

type Props = {
  secondsFor: (day: string) => number;
  targetMinutes: number;
  planStart: string;
  planEnd: string;
  weeks?: number;
};

const SHADES = ["bg-surface-deep", "bg-brand-100", "bg-brand-400", "bg-brand-700"];
const SHADE_LABELS = ["none", "under half", "most of it", "target hit"];

function shade(minutes: number, target: number): number {
  if (minutes <= 0) return 0;
  if (minutes < target / 2) return 1;
  if (minutes < target) return 2;
  return 3;
}

export function PracticeCalendar({ secondsFor, targetMinutes, planStart, planEnd, weeks = 6 }: Props) {
  const today = dayKey();
  const thisMonday = addDays(today, -weekdayIndex(today));
  const first = addDays(thisMonday, -(weeks - 1) * 7);
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(first, i));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">last {weeks} weeks</h2>
        <span className="text-xs text-ink-faint">outlined days are inside the plan</span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-x-3">
        <div className="grid grid-rows-7 gap-1.5 text-[10px] leading-none text-ink-faint">
          {weekdayLabels().map((d, i) => (
            <span key={d} className="flex items-center">
              {i % 2 === 0 ? d : ""}
            </span>
          ))}
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-1.5" role="grid" aria-label="practice minutes by day">
          {cells.map((key) => {
            const future = key > today;
            const minutes = Math.floor(secondsFor(key) / 60);
            const inPlan = key >= planStart && key <= planEnd;
            return (
              <div
                key={key}
                role="gridcell"
                aria-label={`${shortDate(key)}, ${future ? "upcoming" : `${minutes} minutes`}`}
                className={`group relative aspect-square min-h-[14px] rounded-[4px] ${
                  future ? "bg-surface-muted/60" : SHADES[shade(minutes, targetMinutes)]
                } ${inPlan ? "ring-1 ring-ink/25 ring-offset-1 ring-offset-white" : ""} ${
                  key === today ? "outline outline-2 outline-offset-2 outline-ink" : ""
                }`}
              >
                <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow-lifted group-hover:block">
                  {shortDate(key)} · {future ? "not yet" : formatMinutes(minutes * 60)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-ink-faint">
        <span>less</span>
        {SHADES.map((s, i) => (
          <span key={s} title={SHADE_LABELS[i]} className={`h-3 w-3 rounded-[3px] ${s}`} />
        ))}
        <span>more</span>
      </div>
    </div>
  );
}
