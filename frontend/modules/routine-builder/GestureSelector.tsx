"use client";

import { useMemo, useState } from "react";
import { HandGlyph } from "@/components/depth/Squircle3D";
import { GESTURES, type GestureId } from "@/modules/mirror/gestures";
import { englishTitle, isTwoHand, SIGN_CATEGORIES, signGloss, signHint, signTitle } from "@/modules/mirror/signs";

type Props = {
  onAdd: (gestureId: GestureId) => void;
  disabled?: boolean;
};

// lessons are made of one-hand signs, so two-hand ones are left out here
const isOneHand = (id: string): id is GestureId => !isTwoHand(id) && id in GESTURES;

export function GestureSelector({ onAdd, disabled }: Props) {
  const [cat, setCat] = useState(0);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const ids = useMemo(() => {
    if (q) {
      const all = new Set(SIGN_CATEGORIES.flatMap((c) => c.ids).filter(isOneHand));
      return [...all].filter((id) => signTitle(id).includes(q) || englishTitle(id).includes(q));
    }
    return SIGN_CATEGORIES[cat].ids.filter(isOneHand);
  }, [cat, q]);

  return (
    <div className="hf-panel flex flex-col gap-4 p-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#4a37b5]">sign library</p>
          <p className="font-display text-xl font-bold">tap a sign to add it</p>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search…"
          aria-label="search signs"
          className="h-10 w-36 rounded-2xl bg-surface-muted px-3 text-sm outline-none ring-[#b9acff] focus:ring-2"
        />
      </div>
      {!q && (
        <div className="flex flex-wrap gap-1.5">
          {SIGN_CATEGORIES.map((c, i) =>
            c.ids.some(isOneHand) ? (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(i)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${cat === i ? "bg-ink text-white" : "bg-surface-muted text-ink-soft hover:text-ink"}`}
              >
                {c.label}
              </button>
            ) : null,
          )}
        </div>
      )}
      <div className="grid max-h-[28rem] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onAdd(id)}
            title={signHint(id)}
            className="group flex items-center gap-2.5 rounded-2xl bg-white px-2.5 py-2 text-left shadow-[0_3px_0_rgba(61,63,143,0.10)] ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-[0_5px_0_rgba(108,85,224,0.25)] hover:ring-[#b9acff] active:translate-y-0.5 active:shadow-none disabled:opacity-40"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f3f0ff] p-1 transition group-hover:rotate-[-6deg]">
              <HandGlyph sign={id} stroke="#6c55e0" dot="#ff7049" width={3.2} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{signTitle(id)}</span>
              {signGloss(id) && <span className="block truncate text-[11px] text-ink-faint">{signGloss(id)}</span>}
            </span>
          </button>
        ))}
        {ids.length === 0 && <p className="col-span-full py-6 text-center text-sm text-ink-faint">no sign called that yet.</p>}
      </div>
    </div>
  );
}
