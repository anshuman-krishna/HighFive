"use client";

import type { CSSProperties, ReactNode } from "react";

type Mark = { value: number; label: string };

type SliderProps = {
  id: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => ReactNode;
  caption?: (value: number) => ReactNode;
  marks?: Mark[];
  reference?: { value: number; label: string } | null;
  describedBy?: string;
};

export function Slider({
  id,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => v,
  caption,
  marks = [],
  reference,
  describedBy,
}: SliderProps) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const style = { "--fill": `${pct(value)}%` } as CSSProperties;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-3">
        <output htmlFor={id} className="font-display text-4xl font-bold leading-none tracking-tight tabular-nums">
          {format(value)}
        </output>
        {caption && <span className="pb-1 text-right text-sm text-ink-soft">{caption(value)}</span>}
      </div>

      <div className="relative pt-1">
        {reference && reference.value >= min && reference.value <= max && (
          <div
            className="pointer-events-none absolute -top-4 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${pct(reference.value)}%` }}
          >
            <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-wider text-ink-faint">
              {reference.label}
            </span>
            <span className="h-4 w-px bg-ink/30" />
          </div>
        )}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-describedby={describedBy}
          className="hf-range"
          style={style}
        />
      </div>

      {marks.length > 0 && (
        <div className="relative h-4 text-[11px] text-ink-faint">
          {marks.map((m) => (
            <button
              key={m.value}
              type="button"
              tabIndex={-1}
              onClick={() => onChange(m.value)}
              className="absolute -translate-x-1/2 whitespace-nowrap transition hover:text-ink first:translate-x-0 last:-translate-x-full"
              style={{ left: `${pct(m.value)}%` }}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
