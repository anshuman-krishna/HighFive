"use client";

import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { dayKey } from "@/lib/dates";
import { secondsOn, usePracticeStore } from "@/lib/practice-store";
import { useRewards } from "@/lib/rewards";
import { useAppStore } from "@/lib/store";
import { isTwoHand } from "@/modules/mirror/signs";
import type { Accessory } from "@/modules/path/curriculum";

/** how well a sign is known: one star for landing it, more for landing it cleanly */
export type Mastery = { best: number; wins: number; last: string };

export function starsFor(m: Mastery | undefined): 0 | 1 | 2 | 3 {
  if (!m || m.wins === 0) return 0;
  if (m.best >= 0.92) return 3;
  if (m.best >= 0.8) return 2;
  return 1;
}

export type QuestKind =
  | "lesson"
  | "lessons2"
  | "clean3"
  | "twoHand"
  | "quiz5"
  | "simon3"
  | "newStar"
  | "minutes5";

export const QUEST_COPY: Record<QuestKind, { title: string; goal: number; icon: string }> = {
  lesson: { title: "finish a lesson", goal: 1, icon: "📘" },
  lessons2: { title: "finish two lessons", goal: 2, icon: "📚" },
  clean3: { title: "land 3 signs at 90% or better", goal: 3, icon: "🎯" },
  twoHand: { title: "sign something with both hands", goal: 1, icon: "🙌" },
  quiz5: { title: "get 5 quiz answers right", goal: 5, icon: "🧠" },
  simon3: { title: "clear 3 rounds of simon says", goal: 3, icon: "🎮" },
  newStar: { title: "earn a new star on any sign", goal: 1, icon: "⭐" },
  minutes5: { title: "practise for 5 minutes", goal: 5, icon: "⏱️" },
};

const POOL: QuestKind[] = ["lesson", "clean3", "newStar", "quiz5", "twoHand", "simon3", "lessons2", "minutes5"];

/** the same three quests for everyone on a given day, always one lesson quest */
export function questsFor(day: string): QuestKind[] {
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const first: QuestKind = h % 2 ? "lesson" : "lessons2";
  const rest = POOL.filter((q) => q !== "lesson" && q !== "lessons2");
  const a = rest[h % rest.length];
  const b = rest[(Math.floor(h / 7) + 1 + rest.indexOf(a)) % rest.length];
  return [first, a, b === a ? rest[(rest.indexOf(a) + 2) % rest.length] : b];
}

type Counters = Partial<Record<Exclude<QuestKind, "lessons2" | "minutes5">, number>>;

type JourneyState = {
  mastery: Record<string, Record<string, Mastery>>;
  /** per profile, per day */
  counters: Record<string, Record<string, Counters>>;
  claimed: Record<string, Record<string, QuestKind[]>>;
  wearing: Record<string, Accessory | null>;
  /** the last thing worth celebrating, picked up by the buddy and toasts */
  lastWin: { at: number; kind: "star" | "quest"; label: string } | null;
  recordWin: (signId: string, accuracy: number) => void;
  bump: (kind: "lesson" | "quiz5" | "simon3") => void;
  wear: (item: Accessory | null) => void;
};

const profile = () => useAppStore.getState().currentProfileId ?? "guest";

export const useJourney = create<JourneyState>()(
  persist(
    (set, get) => ({
      mastery: {},
      counters: {},
      claimed: {},
      wearing: {},
      lastWin: null,

      recordWin: (signId, accuracy) => {
        const pid = profile();
        const today = dayKey(new Date());
        const mine = get().mastery[pid] ?? {};
        const before = mine[signId];
        const next: Mastery = {
          best: Math.max(before?.best ?? 0, accuracy),
          wins: (before?.wins ?? 0) + 1,
          last: today,
        };
        const gained = starsFor(next) > starsFor(before);
        const day = { ...(get().counters[pid]?.[today] ?? {}) };
        if (accuracy >= 0.9) day.clean3 = (day.clean3 ?? 0) + 1;
        if (isTwoHand(signId)) day.twoHand = (day.twoHand ?? 0) + 1;
        if (gained) day.newStar = (day.newStar ?? 0) + 1;
        set((s) => ({
          mastery: { ...s.mastery, [pid]: { ...mine, [signId]: next } },
          counters: { ...s.counters, [pid]: { ...(s.counters[pid] ?? {}), [today]: day } },
          lastWin: gained ? { at: Date.now(), kind: "star", label: `${starsFor(next)}★` } : s.lastWin,
        }));
        checkQuests();
      },

      bump: (kind) => {
        const pid = profile();
        const today = dayKey(new Date());
        const day = { ...(get().counters[pid]?.[today] ?? {}) };
        day[kind] = (day[kind] ?? 0) + 1;
        set((s) => ({ counters: { ...s.counters, [pid]: { ...(s.counters[pid] ?? {}), [today]: day } } }));
        checkQuests();
      },

      wear: (item) => set((s) => ({ wearing: { ...s.wearing, [profile()]: item } })),
    }),
    {
      name: "highfive-journey",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ mastery: s.mastery, counters: s.counters, claimed: s.claimed, wearing: s.wearing }),
    },
  ),
);

export function questProgress(kind: QuestKind, counters: Counters, minutes: number): number {
  switch (kind) {
    case "lessons2":
      return counters.lesson ?? 0;
    case "minutes5":
      return minutes;
    default:
      return counters[kind] ?? 0;
  }
}

/** marks newly finished quests once, so the celebration only happens the first time */
function checkQuests() {
  const pid = profile();
  const today = dayKey(new Date());
  const state = useJourney.getState();
  const counters = state.counters[pid]?.[today] ?? {};
  const minutes = Math.floor(secondsOn(usePracticeStore.getState(), pid, today) / 60);
  const claimed = state.claimed[pid]?.[today] ?? [];
  const finished = questsFor(today).filter(
    (q) => !claimed.includes(q) && questProgress(q, counters, minutes) >= QUEST_COPY[q].goal,
  );
  if (!finished.length) return;
  useJourney.setState((s) => ({
    claimed: { ...s.claimed, [pid]: { ...(s.claimed[pid] ?? {}), [today]: [...claimed, ...finished] } },
    lastWin: { at: Date.now(), kind: "quest", label: QUEST_COPY[finished[0]].title },
  }));
  useAppStore.getState().setMascotMood("celebrating");
  for (const q of finished) useRewards.getState().earn(QUEST_REWARD, `quest: ${QUEST_COPY[q].title}`);
  useAppStore.getState().pushEvent({ kind: "nudge", message: `quest done · +${QUEST_REWARD * finished.length} fives` });
}

export const QUEST_REWARD = 15;

/** quests also complete from practice time, which ticks outside these events */
export function refreshQuests() {
  checkQuests();
}

// device-stored progress only exists in the browser, so the first render
// matches the server's (empty) one and the real values follow straight after
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** what's been learned on this device, topped up with what the server remembers */
export function useMyMastery(): Record<string, Mastery> {
  const mounted = useMounted();
  const pid = useAppStore((s) => s.currentProfileId) ?? "guest";
  const stored = useJourney((s) => s.mastery[pid]) ?? EMPTY;
  const server = useAppStore((s) => s.summary?.sign_best);
  const local = mounted ? stored : EMPTY;
  return useMemo(() => {
    if (!server || !mounted) return local;
    const merged: Record<string, Mastery> = { ...local };
    for (const [sign, best] of Object.entries(server)) {
      const mine = merged[sign];
      merged[sign] = {
        best: Math.max(mine?.best ?? 0, best),
        wins: Math.max(mine?.wins ?? 0, 1),
        last: mine?.last ?? "",
      };
    }
    return merged;
  }, [local, server, mounted]);
}

export function useWearing(): Accessory | null {
  const mounted = useMounted();
  const pid = useAppStore((s) => s.currentProfileId) ?? "guest";
  const item = useJourney((s) => s.wearing[pid] ?? null);
  return mounted ? item : null;
}

const EMPTY: Record<string, Mastery> = {};
