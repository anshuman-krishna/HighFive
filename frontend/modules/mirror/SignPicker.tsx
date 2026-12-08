"use client";

import { useMemo, useState } from "react";
import { HandGlyph } from "@/components/depth/Squircle3D";
import { starsFor, useMyMastery } from "@/lib/journey";
import { englishTitle, isTwoHand, SIGN_CATEGORIES, signGloss, signHint, signTitle, type SignId } from "./signs";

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
          if (signTitle(id).includes(q) || englishTitle(id).includes(q) || signHint(id).toLowerCase().includes(q)) {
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
  const mastery = useMyMastery();
  const earned = current ? current.ids.reduce((n, id) => n + starsFor(mastery[id]), 0) : 0;

  return (
    <section
      aria-label="pick a sign"
      className="hf-panel flex flex-col gap-4 p-5"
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

      {!q && current && (
        <div className="-mt-1 flex items-center justify-between gap-3 text-xs text-ink-faint">
          <p>{current.blurb}</p>
          <span className="shrink-0 font-semibold text-[#c48a16]">
            ★ {earned}/{current.ids.length * 3}
          </span>
        </div>
      )}

      <ul className="grid max-h-[22rem] grid-cols-2 gap-2 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {visible.map((id) => {
          const selected = id === active;
          const stars = starsFor(mastery[id]);
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-pressed={selected}
                aria-label={`${signTitle(id)}${stars ? `, ${stars} star${stars === 1 ? "" : "s"}` : ""}`}
                className={`group flex w-full items-center gap-2.5 rounded-2xl border p-2 text-left transition ${
                  selected
                    ? "border-ink bg-white shadow-[0_3px_0_#17152b]"
                    : "border-ink/10 bg-white/80 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
                }`}
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl p-1 ${selected ? "bg-brand-100" : "bg-surface-muted"}`}>
                  <HandGlyph sign={id} stroke={selected ? "#c4421f" : "#5a62d9"} dot={selected ? "#ff7049" : "#6a72e6"} width={3.4} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{signTitle(id)}</span>
                  <span className="flex items-center gap-1 text-[10px]">
                    <span className="tracking-tight text-[#e0a800]" aria-hidden>
                      {"★".repeat(stars)}
                      <span className="text-ink/15">{"★".repeat(3 - stars)}</span>
                    </span>
                    {signGloss(id) && <span className="truncate text-ink-faint">{signGloss(id)}</span>}
                    {isTwoHand(id) && <span className="rounded-full bg-accent-lilac/40 px-1.5 font-medium text-ink-soft">2 hands</span>}
                  </span>
                </span>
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
