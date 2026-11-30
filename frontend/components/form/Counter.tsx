"use client";

import { useEffect, useRef, useState } from "react";

type CounterProps = {
  id: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: (value: number) => string;
  onChange: (value: number) => void;
  presets?: { value: number; label: string }[];
  describedBy?: string;
  size?: "md" | "sm";
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function Counter({
  id,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  presets,
  describedBy,
  size = "md",
}: CounterProps) {
  const [draft, setDraft] = useState(String(value));
  const latest = useRef(value);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    latest.current = value;
    setDraft(String(value));
  }, [value]);

  useEffect(() => stopRepeat, []);

  function nudge(dir: 1 | -1) {
    const next = clamp(latest.current + dir * step, min, max);
    if (next === latest.current) return;
    latest.current = next;
    onChange(next);
  }

  // press and hold to keep counting, speeding up after a beat
  function startRepeat(dir: 1 | -1) {
    nudge(dir);
    let delay = 380;
    const loop = () => {
      nudge(dir);
      delay = Math.max(60, delay * 0.8);
      timer.current = window.setTimeout(loop, delay);
    };
    timer.current = window.setTimeout(loop, delay);
  }

  function stopRepeat() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }

  function commit() {
    const parsed = Number.parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const snapped = clamp(Math.round(parsed / step) * step, min, max);
    setDraft(String(snapped));
    if (snapped !== value) onChange(snapped);
  }

  const dims = size === "sm" ? "h-10" : "h-14";
  const btn =
    "grid aspect-square h-full place-items-center text-xl text-ink-soft transition hover:bg-surface-muted hover:text-ink active:bg-surface-deep disabled:pointer-events-none disabled:opacity-30 select-none touch-none";

  return (
    <div className="flex flex-col gap-2.5">
      <div className={`flex ${dims} w-fit items-stretch overflow-hidden rounded-xl border border-ink/15 bg-white`}>
        <button
          type="button"
          aria-label="decrease"
          disabled={value <= min}
          onPointerDown={() => startRepeat(-1)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), nudge(-1))}
          className={`${btn} border-r border-ink/10`}
        >
          −
        </button>
        <label className="flex items-baseline gap-1.5 px-4">
          <input
            id={id}
            inputMode="numeric"
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ""))}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit();
              }
              if (e.key === "ArrowUp") (e.preventDefault(), nudge(1));
              if (e.key === "ArrowDown") (e.preventDefault(), nudge(-1));
            }}
            aria-describedby={describedBy}
            role="spinbutton"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            className={`w-[3ch] self-center bg-transparent text-center font-display font-bold tabular-nums outline-none ${
              size === "sm" ? "text-lg" : "text-2xl"
            }`}
            style={{ width: `${Math.max(2, String(max).length) + 0.5}ch` }}
          />
          {unit && <span className="self-center text-sm text-ink-faint">{unit(value)}</span>}
        </label>
        <button
          type="button"
          aria-label="increase"
          disabled={value >= max}
          onPointerDown={() => startRepeat(1)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), nudge(1))}
          className={`${btn} border-l border-ink/10`}
        >
          +
        </button>
      </div>

      {presets && (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(clamp(p.value, min, max))}
              aria-pressed={p.value === value}
              className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                p.value === value
                  ? "border-ink bg-ink text-white"
                  : "border-ink/10 bg-white text-ink-soft hover:border-ink/30 hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
