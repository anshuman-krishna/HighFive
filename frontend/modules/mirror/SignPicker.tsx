"use client";

import { useMemo, useState } from "react";
import { isTwoHand, SIGN_CATEGORIES, signHint, signTitle, type SignId } from "./signs";

type Props = {
  active: SignId;
  onChange: (id: SignId) => void;
};

export function SignPicker({ active, onChange }: Props) {
  const initialCategory =
    SIGN_CATEGORIES.find((c) => c.ids.includes(active))?.id ?? SIGN_CATEGORIES[0].id;
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (q) {
      const seen = new Set<SignId>();
      const hits: SignId[] = [];
      for (const c of SIGN_CATEGORIES) {
        for (const id of c.ids) {
          if (seen.has(id)) continue;
          if (signTitle(id).includes(q) || signHint(id).toLowerCase().includes(q)) {
            seen.add(id);
            hits.push(id);
          }
        }
      }
      return hits;
    }
    return SIGN_CATEGORIES.find((c) => c.id === category)?.ids ?? [];
  }, [q, category]);

  const current = SIGN_CATEGORIES.find((c) => c.id === category);

  return (
    <section
      aria-label="pick a sign"
      className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-white/90 p-5 shadow-soft backdrop-blur"
      data-tour="sign-picker"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">pick a sign</h2>
        <span className="text-xs text-ink-faint">
          {SIGN_CATEGORIES.reduce((n, c) => n + c.ids.length, 0)} to try
        </span>
      </div>

      <label className="relative block">
        <span className="sr-only">search signs</span>
        <svg
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
        >
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search, e.g. water"
          maxLength={40}
          className="w-full rounded-xl border border-ink/10 bg-surface px-9 py-2 text-sm placeholder:text-ink-faint focus:border-brand-400"
        />
      </label>

      {!q && (
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]" role="tablist" aria-label="sign groups">
          {SIGN_CATEGORIES.map((c) => {
            const selected = c.id === category;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(c.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                  selected
                    ? "bg-ink text-white"
                    : "bg-surface-muted text-ink-soft hover:bg-ink/5 hover:text-ink"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}

      {!q && current && <p className="-mt-1 text-xs text-ink-faint">{current.blurb}</p>}

      <ul className="grid max-h-[22rem] grid-cols-2 gap-2 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {visible.map((id) => {
          const selected = id === active;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-pressed={selected}
                className={`group flex w-full flex-col items-start gap-0.5 rounded-xl border px-3 py-2 text-left transition ${
                  selected
                    ? "border-brand-500 bg-brand-50 shadow-glow"
                    : "border-ink/10 bg-white hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
                }`}
              >
                <span className="text-sm font-semibold text-ink">{signTitle(id)}</span>
                {isTwoHand(id) && (
                  <span className="rounded-full bg-accent-lilac/40 px-1.5 text-[10px] font-medium text-ink-soft">
                    two hands
                  </span>
                )}
              </button>
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="col-span-2 rounded-xl bg-surface-muted px-3 py-4 text-center text-sm text-ink-soft">
            nothing matches &ldquo;{query}&rdquo; yet.
          </li>
        )}
      </ul>
    </section>
  );
}
