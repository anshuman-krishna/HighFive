"use client";

import { useEffect } from "react";
import { dayKey } from "@/lib/dates";
import { QUEST_COPY, questProgress, questsFor, refreshQuests, useJourney, useMounted } from "@/lib/journey";
import { secondsOn, usePracticeStore } from "@/lib/practice-store";
import { useAppStore } from "@/lib/store";

export function DailyQuests() {
  const mounted = useMounted();
  const pid = useAppStore((s) => s.currentProfileId) ?? "guest";
  const today = dayKey(new Date());
  const storedCounters = useJourney((s) => s.counters[pid]?.[today]);
  const storedClaimed = useJourney((s) => s.claimed[pid]?.[today]);
  const storedMinutes = usePracticeStore((s) => Math.floor(secondsOn(s, pid, today) / 60));
  const counters = (mounted && storedCounters) || {};
  const claimed = (mounted && storedClaimed) || [];
  const minutes = mounted ? storedMinutes : 0;
  const quests = questsFor(today);
  const done = quests.filter((q) => claimed.includes(q)).length;

  useEffect(() => {
    refreshQuests();
  }, [minutes]);

  return (
    <section className="hf-panel p-5" aria-labelledby="quests-title">
      <div className="flex items-center justify-between">
        <h3 id="quests-title" className="font-display text-lg font-bold">
          today&apos;s quests
        </h3>
        <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-ink-soft">
          {done}/{quests.length}
        </span>
      </div>
      <ul className="mt-3 flex flex-col gap-2.5">
        {quests.map((q) => {
          const copy = QUEST_COPY[q];
          const value = Math.min(copy.goal, questProgress(q, counters, minutes));
          const finished = claimed.includes(q);
          return (
            <li
              key={q}
              className={`flex items-center gap-3 rounded-2xl p-2.5 ring-1 transition ${
                finished ? "bg-accent-mint/25 ring-accent-mint/60" : "bg-white/80 ring-ink/5"
              }`}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-lg shadow-soft" aria-hidden>
                {finished ? "✅" : copy.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-medium ${finished ? "text-ink-soft line-through decoration-ink/30" : ""}`}>
                  {copy.title}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-400 to-accent-sun transition-[width] duration-500"
                      style={{ width: `${(value / copy.goal) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] tabular-nums text-ink-faint">
                    {value}/{copy.goal}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-ink-faint">new quests every morning. finishing one makes hiffy dance.</p>
    </section>
  );
}
