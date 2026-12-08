"use client";

import { Button } from "@/components/Button";
import type { RoutineStep } from "@/services/api";

type Props = {
  steps: RoutineStep[];
  maxSteps: number;
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
};

export function StepBuilder({ steps, maxSteps, onRemove, onMoveUp, onMoveDown }: Props) {
  if (steps.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-[#d2c8ff] bg-[#faf8ff] p-8 text-center text-sm text-ink-soft">
        <span className="text-3xl" aria-hidden>
          🧩
        </span>
        <b className="font-display text-base text-ink">your lesson is empty</b>
        tap signs in the library to drop them in here, up to {maxSteps}.
      </div>
    );
  }

  return (
    <div className="hf-panel p-6">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-xs font-semibold text-ink-faint">steps</p>
          <p className="font-display text-lg">
            {steps.length} / {maxSteps}
          </p>
        </div>
        {steps.length >= maxSteps && (
          <span className="text-xs text-ink-faint">max reached</span>
        )}
      </div>

      <ol className="mt-4 flex flex-col gap-2">
        {steps.map((step, i) => (
          <li
            key={`${step.gesture_id}-${i}`}
            className="flex items-center gap-3 rounded-2xl border border-ink/5 bg-surface-muted/60 px-4 py-3"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-semibold text-white">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium capitalize">
                {step.gesture_id.replace(/_/g, " ")}
              </p>
              <p className="truncate text-xs text-ink-faint">{step.prompt}</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                disabled={i === 0}
                onClick={() => onMoveUp(i)}
              >
                ↑
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={i === steps.length - 1}
                onClick={() => onMoveDown(i)}
              >
                ↓
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onRemove(i)}>
                ×
              </Button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
