"use client";

import { weekdayLabels, addDays, dayKey, shortDate, weekdayIndex } from "@/lib/dates";

type Props = {
  secondsFor: (day: string) => number;
  targetMinutes: number;
  practiceDays: number[];
};

export function WeekStrip({ secondsFor, targetMinutes, practiceDays }: Props) {
  const today = dayKey();
  const monday = addDays(today, -weekdayIndex(today));
  const days = weekdayLabels().map((label, i) => {
    const key = addDays(monday, i);
    return { label, key, minutes: Math.floor(secondsFor(key) / 60), planned: practiceDays.includes(i) };
  });
  const scale = Math.max(targetMinutes * 1.25, ...days.map((d) => d.minutes), 1);
  const hit = days.filter((d) => d.planned && d.minutes >= targetMinutes).length;
  const planned = days.filter((d) => d.planned).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">this week</h2>
        <p className="text-sm text-ink-soft">
          <span className="font-semibold tabular-nums text-ink">{hit}</span> of {planned} planned days done
        </p>
      </div>

      <div>
        <div className="relative grid h-32 grid-cols-7 items-end gap-2">
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-ink/30"
            style={{ bottom: `${(targetMinutes / scale) * 100}%` }}
            aria-hidden
          />
          {days.map((d) => {
            const future = d.key > today;
            const met = d.minutes >= targetMinutes;
            return (
              <div key={d.key} className="group relative flex h-full items-end justify-center">
                {d.minutes > 0 ? (
                  <div
                    className={`w-full max-w-[44px] rounded-t-[4px] transition-[height] duration-700 ${
                      met ? "bg-ink" : "bg-brand-400"
                    }`}
                    style={{ height: `${Math.max(4, (d.minutes / scale) * 100)}%` }}
                  />
                ) : (
                  <div
                    className={`h-1 w-full max-w-[44px] rounded-full ${
                      d.planned && !future && d.key !== today ? "bg-rose-300" : "bg-surface-deep"
                    }`}
                  />
                )}
                <div className="pointer-events-none absolute bottom-full z-20 mb-1 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow-lifted group-hover:block">
                  {shortDate(d.key)} · {d.minutes} min{!d.planned && " · rest day"}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-2">
          {days.map((d) => (
            <span
              key={d.key}
              className={`grid h-6 place-items-center rounded-md text-[11px] ${
                d.key === today ? "bg-ink font-medium text-white" : d.planned ? "text-ink" : "text-ink-faint"
              }`}
            >
              {d.label}
            </span>
          ))}
        </div>
      </div>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-ink" /> hit {targetMinutes} min
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-brand-400" /> some practice
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-300" /> missed a planned day
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-ink/40" /> target
        </span>
      </p>
    </div>
  );
}
