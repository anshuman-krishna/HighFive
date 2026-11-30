"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { GoalSnapshot, LearningPlan, PlanInput } from "@/services/goals";
import { addDays, dayKey } from "./dates";

const KEEP_DAYS = 120;

type DayMap = Record<string, number>;

export type OutboxEntry = {
  key: string;
  profileId: string;
  day: string;
  seconds: number;
};

type PracticeState = {
  log: Record<string, DayMap>;
  buffer: Record<string, DayMap>;
  outbox: OutboxEntry[];
  snapshots: Record<string, GoalSnapshot>;
  plans: Record<string, LearningPlan>;
  pendingPlans: Record<string, PlanInput>;
  addSeconds: (profileId: string, seconds: number, day?: string) => void;
  drainBuffer: () => OutboxEntry[];
  resolveOutbox: (key: string) => void;
  applySnapshot: (profileId: string, snap: GoalSnapshot) => void;
  storePlan: (profileId: string, plan: LearningPlan, synced: boolean) => void;
};

function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `practice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function prune(days: DayMap): DayMap {
  const cutoff = addDays(dayKey(), -KEEP_DAYS);
  return Object.fromEntries(Object.entries(days).filter(([d]) => d >= cutoff));
}

export const usePracticeStore = create<PracticeState>()(
  persist(
    (set, get) => ({
      log: {},
      buffer: {},
      outbox: [],
      snapshots: {},
      plans: {},
      pendingPlans: {},

      addSeconds: (profileId, seconds, day = dayKey()) =>
        set((state) => {
          if (seconds <= 0) return state;
          const log = { ...(state.log[profileId] ?? {}) };
          log[day] = (log[day] ?? 0) + seconds;
          const buffer = { ...(state.buffer[profileId] ?? {}) };
          buffer[day] = (buffer[day] ?? 0) + seconds;
          return {
            log: { ...state.log, [profileId]: prune(log) },
            buffer: { ...state.buffer, [profileId]: buffer },
          };
        }),

      drainBuffer: () => {
        const fresh: OutboxEntry[] = [];
        for (const [profileId, days] of Object.entries(get().buffer)) {
          for (const [day, seconds] of Object.entries(days)) {
            const whole = Math.floor(seconds);
            if (whole >= 1) fresh.push({ key: newKey(), profileId, day, seconds: whole });
          }
        }
        set((state) => ({ buffer: {}, outbox: [...state.outbox, ...fresh].slice(-300) }));
        return get().outbox;
      },

      resolveOutbox: (key) =>
        set((state) => ({ outbox: state.outbox.filter((e) => e.key !== key) })),

      applySnapshot: (profileId, snap) =>
        set((state) => {
          const plans = { ...state.plans };
          const pending = state.pendingPlans[profileId];
          if (snap.plan) plans[profileId] = snap.plan;
          else if (!pending) delete plans[profileId];
          return { snapshots: { ...state.snapshots, [profileId]: snap }, plans };
        }),

      storePlan: (profileId, plan, synced) =>
        set((state) => {
          const pendingPlans = { ...state.pendingPlans };
          if (synced) delete pendingPlans[profileId];
          else pendingPlans[profileId] = plan;
          return { plans: { ...state.plans, [profileId]: plan }, pendingPlans };
        }),
    }),
    {
      name: "highfive-practice",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        log: s.log,
        buffer: s.buffer,
        outbox: s.outbox,
        snapshots: s.snapshots,
        plans: s.plans,
        pendingPlans: s.pendingPlans,
      }),
    },
  ),
);

// the device log and the server can each know about time the other doesn't, take the larger
export function secondsOn(
  state: Pick<PracticeState, "log" | "snapshots">,
  profileId: string | null,
  day: string,
): number {
  if (!profileId) return 0;
  const local = state.log[profileId]?.[day] ?? 0;
  const remote = state.snapshots[profileId]?.history.find((h) => h.date === day)?.seconds ?? 0;
  return Math.max(local, remote);
}
