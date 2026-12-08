"use client";

import type { ReactNode } from "react";
import { weekdayLabels } from "@/lib/dates";

type Option<T extends string> = { value: T; label: string; detail?: string; glyph?: ReactNode };

export function ChoiceCards<T extends string>({
  name,
  value,
  options,
  onChange,
  columns = 3,
}: {
  name: string;
  value: T | null;
  options: Option<T>[];
  onChange: (v: T) => void;
  columns?: 2 | 3;
}) {
  return (
    <div className={`grid gap-2.5 ${columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
      {options.map((opt) => {
        const picked = opt.value === value;
        return (
          <label
            key={opt.value}
            className={`relative flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 has-[:focus-visible]:ring-offset-2 ${
              picked
                ? "border-ink bg-white shadow-[0_2px_0_0_rgba(26,29,38,0.9)]"
                : "border-ink/10 bg-white/60 hover:border-ink/30 hover:bg-white"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={picked}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            <span className="flex items-center justify-between gap-2">
              <span className="font-display text-[15px] font-semibold">{opt.label}</span>
              <span
                aria-hidden
                className={`grid h-4 w-4 place-items-center rounded-full border transition ${
                  picked ? "border-ink" : "border-ink/25"
                }`}
              >
                {picked && <span className="h-2 w-2 rounded-full bg-ink" />}
              </span>
            </span>
            {opt.glyph}
            {opt.detail && <span className="text-xs leading-relaxed text-ink-soft">{opt.detail}</span>}
          </label>
        );
      })}
    </div>
  );
}

export function Segmented<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex w-full rounded-xl border border-ink/15 bg-surface-muted p-1">
      {options.map((opt) => {
        const picked = opt.value === value;
        return (
          <label
            key={opt.value}
            className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-center text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
              picked ? "bg-white font-medium text-ink shadow-soft" : "text-ink-soft hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={picked}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

export function ChipChecks<T extends string>({
  values,
  options,
  onChange,
  describedBy,
}: {
  values: T[];
  options: Option<T>[];
  onChange: (next: T[]) => void;
  describedBy?: string;
}) {
  const toggle = (v: T) =>
    onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);

  return (
    <div className="flex flex-wrap gap-2" aria-describedby={describedBy}>
      {options.map((opt) => {
        const on = values.includes(opt.value);
        return (
          <label
            key={opt.value}
            className={`flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-2 pr-3.5 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 has-[:focus-visible]:ring-offset-2 ${
              on ? "border-ink bg-ink text-white" : "border-ink/15 bg-white text-ink-soft hover:border-ink/35 hover:text-ink"
            }`}
          >
            <input type="checkbox" checked={on} onChange={() => toggle(opt.value)} className="sr-only" />
            <span
              aria-hidden
              className={`grid h-5 w-5 place-items-center rounded-full text-[11px] transition ${
                on ? "bg-white/15" : "bg-surface-muted"
              }`}
            >
              {on ? "✓" : "+"}
            </span>
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

export function WeekdayPicker({
  values,
  onChange,
  describedBy,
}: {
  values: number[];
  onChange: (next: number[]) => void;
  describedBy?: string;
}) {
  const toggle = (d: number) =>
    onChange(values.includes(d) ? values.filter((x) => x !== d) : [...values, d].sort());

  return (
    <div className="grid grid-cols-7 gap-1.5" aria-describedby={describedBy}>
      {weekdayLabels().map((label, i) => {
        const on = values.includes(i);
        return (
          <label
            key={label}
            className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border py-2.5 text-xs transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
              on ? "border-ink bg-ink text-white" : "border-ink/10 bg-white text-ink-soft hover:border-ink/30"
            }`}
          >
            <input type="checkbox" checked={on} onChange={() => toggle(i)} className="sr-only" aria-label={label} />
            <span className="font-medium">{label}</span>
            <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-accent-mint" : "bg-ink/10"}`} />
          </label>
        );
      })}
    </div>
  );
}
