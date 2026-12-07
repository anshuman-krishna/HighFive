"use client";

import { useState } from "react";
import { allowWrite } from "@/lib/site-status";
import { useAppStore } from "@/lib/store";
import { updateDailyGoal } from "@/services/api";

const MIN_TARGET = 1;
const MAX_TARGET = 20;

export function DailyGoalStrip() {
  const goal = useAppStore((s) => s.summary?.daily_goal ?? null);
  const profileId = useAppStore((s) => s.currentProfileId);
  const applySummary = useAppStore((s) => s.applyProgressSummary);
  const [saving, setSaving] = useState(false);

  if (!goal) return null;

  const target = Math.max(goal.target, 1);
  const progress = Math.min(goal.progress, target);
  const pct = Math.round((progress / target) * 100);
  const met = progress >= target;

  async function adjustTarget(delta: number) {
    if (!profileId || saving) return;
    if (!allowWrite("change-goal")) return;
    const next = Math.min(Math.max(target + delta, MIN_TARGET), MAX_TARGET);
    if (next === target) return;
    setSaving(true);
    try {
      applySummary(await updateDailyGoal(profileId, next));
    } catch {
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-4 rounded-3xl border border-ink/5 bg-white p-4 shadow-soft">
      <div className="flex items-center gap-2 text-sm">
        <span className="pill w-fit whitespace-nowrap">daily goal</span>
        <span className="font-medium">
          {progress} / {target} signs today
        </span>
        <span className="flex items-center gap-1">
          <StepButton label="lower daily goal" onClick={() => adjustTarget(-1)} disabled={saving || target <= MIN_TARGET}>
            −
          </StepButton>
          <StepButton label="raise daily goal" onClick={() => adjustTarget(1)} disabled={saving || target >= MAX_TARGET}>
            +
          </StepButton>
        </span>
      </div>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${
            met ? "bg-accent-mint" : "bg-brand-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-ink-faint">{met ? "goal met ✓" : `${target - progress} to go`}</span>
    </div>
  );
}

function StepButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-6 w-6 place-items-center rounded-full border border-ink/10 text-sm leading-none text-ink-soft transition hover:border-ink/25 hover:text-ink disabled:opacity-30"
    >
      {children}
    </button>
  );
}
