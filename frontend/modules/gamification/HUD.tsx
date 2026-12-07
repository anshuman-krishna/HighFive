"use client";

import { useAppStore } from "@/lib/store";
import { TodayChip } from "@/modules/goals/TodayChip";

export function HUD() {
  const summary = useAppStore((s) => s.summary);

  const streak = summary?.current_streak ?? 0;
  const level = summary?.level ?? 0;
  const xpInto = summary?.xp_into_level ?? 0;
  const xpTo = summary?.xp_to_next_level ?? 50;
  const pct = Math.min(100, Math.round((xpInto / Math.max(xpTo, 1)) * 100));

  return (
    <div className="flex items-center gap-3 text-sm">
      <TodayChip />
      <StreakChip streak={streak} />
      <div className="hidden flex-col gap-1 xl:flex">
        <div className="flex items-baseline justify-between gap-4 text-xs text-ink-faint">
          <span className="font-medium text-ink">lvl {level}</span>
          <span className="tabular-nums">
            {xpInto} / {xpTo} xp
          </span>
        </div>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-lilac transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function StreakChip({ streak }: { streak: number }) {
  const active = streak > 0;
  return (
    <div
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition ${
        active ? "bg-accent-peach/70 text-ink" : "bg-surface-muted text-ink-faint"
      }`}
      aria-label={`streak ${streak} days`}
    >
      <span className={active ? "animate-bounceSoft" : ""}>🔥</span>
      <span className="tabular-nums">{streak}</span>
    </div>
  );
}
