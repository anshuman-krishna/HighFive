"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { isTwoHand, signTitle } from "@/modules/mirror/signs";
import type { Routine } from "@/services/api";

type Props = {
  routines: Routine[];
  completedIds: readonly string[];
  onSelect: (routine: Routine) => void;
};

const ACCENTS = [
  "bg-accent-mint",
  "bg-accent-peach",
  "bg-accent-lilac",
  "bg-brand-400",
  "bg-accent-sun",
] as const;

// friendlier names for the scenario tags, in the order they're offered
const TOPICS: { id: string; label: string; tags: string[] }[] = [
  { id: "everyday", label: "everyday", tags: ["daily", "home", "mealtime", "manners", "communication"] },
  { id: "feelings", label: "feelings", tags: ["feelings"] },
  { id: "family", label: "family & friends", tags: ["family"] },
  { id: "two-hands", label: "two hands", tags: ["two hands"] },
  { id: "alphabet", label: "spelling", tags: ["alphabet"] },
  { id: "custom", label: "made by you", tags: ["custom"] },
];

function topicOf(routine: Routine): string {
  if (routine.is_custom) return "custom";
  return TOPICS.find((t) => t.tags.includes(routine.scenario_tag))?.id ?? "everyday";
}

export function RoutinePicker({ routines, completedIds, onSelect }: Props) {
  const [topic, setTopic] = useState<string>("all");

  const counts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const r of routines) out[topicOf(r)] = (out[topicOf(r)] ?? 0) + 1;
    return out;
  }, [routines]);

  const visible = topic === "all" ? routines : routines.filter((r) => topicOf(r) === topic);
  const done = routines.filter((r) => completedIds.includes(r.id)).length;

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="lesson topics">
          {[{ id: "all", label: "all lessons" }, ...TOPICS].map((t) => {
            const count = t.id === "all" ? routines.length : counts[t.id] ?? 0;
            if (count === 0) return null;
            const selected = topic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTopic(t.id)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  selected
                    ? "bg-ink text-white shadow-soft"
                    : "bg-white/80 text-ink-soft ring-1 ring-ink/10 hover:text-ink hover:ring-ink/20"
                }`}
              >
                {t.label}
                <span className={`text-xs tabular-nums ${selected ? "text-white/60" : "text-ink-faint"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        {done > 0 && (
          <p className="text-sm text-ink-faint">
            {done} of {routines.length} finished
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((routine, i) => {
          const finished = completedIds.includes(routine.id);
          const custom = routine.is_custom === true;
          const accent = ACCENTS[i % ACCENTS.length];
          const twoHands = routine.steps.some((s) => isTwoHand(s.gesture_id));
          const preview = routine.steps.slice(0, 4).map((s) => signTitle(s.gesture_id));
          return (
            <div key={routine.id} className="group relative">
              <button
                type="button"
                onClick={() => onSelect(routine)}
                className="relative flex h-full w-full flex-col items-start gap-2.5 overflow-hidden rounded-3xl border border-white/80 bg-white/90 p-5 text-left shadow-soft backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-lifted"
              >
                <span
                  className={`absolute -right-10 -top-10 h-28 w-28 rounded-full ${accent} opacity-30 blur-2xl transition duration-500 group-hover:opacity-60`}
                />
                <div className="relative flex flex-wrap items-center gap-1.5">
                  <span className="pill">
                    {routine.steps.length} step{routine.steps.length === 1 ? "" : "s"}
                  </span>
                  {twoHands && <span className="pill bg-accent-lilac/40 text-ink">two hands</span>}
                  {custom && <span className="pill bg-accent-sun/50 text-ink">yours</span>}
                  {finished && <span className="pill bg-accent-mint/40 text-ink">done ✓</span>}
                </div>
                <h3 className="relative font-display text-lg font-semibold leading-snug">{routine.name}</h3>
                <p className="relative line-clamp-2 text-sm text-ink-soft">{routine.description}</p>
                <div className="relative mt-auto flex flex-wrap gap-1 pt-1">
                  {preview.map((title, n) => (
                    <span key={`${title}-${n}`} className="rounded-md bg-surface-muted px-1.5 py-0.5 text-[11px] text-ink-soft">
                      {title}
                    </span>
                  ))}
                </div>
                <span className="relative inline-flex items-center gap-1 pt-1 text-sm font-semibold text-brand-600 transition group-hover:gap-2 group-hover:text-brand-700">
                  {finished ? "play again" : "start"}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path d="M2 7 H12 M8 3 L12 7 L8 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
              {custom && (
                <Link
                  href={`/create-routine?edit=${routine.id}`}
                  className="absolute bottom-5 right-5 text-sm text-ink-faint hover:text-brand-600"
                >
                  edit
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
