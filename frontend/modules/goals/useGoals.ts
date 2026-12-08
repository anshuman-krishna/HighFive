"use client";

import { useQuery } from "@tanstack/react-query";
import { usePracticeStore } from "@/lib/practice-store";
import { READ_ONLY } from "@/lib/site-status";
import { fetchGoals, savePlan, type LearningPlan, type PlanInput } from "@/services/goals";

export function toPlanInput(plan: PlanInput | LearningPlan): PlanInput {
  return {
    headline: plan.headline,
    motivation: plan.motivation,
    focus_areas: plan.focus_areas,
    level: plan.level,
    daily_minutes: plan.daily_minutes,
    target_accuracy: plan.target_accuracy,
    signs_per_day: plan.signs_per_day,
    plan_days: plan.plan_days,
    practice_days: plan.practice_days,
    start_date: plan.start_date,
    reminder_time: plan.reminder_time,
  };
}

async function syncPendingPlan(profileId: string) {
  const { pendingPlans, storePlan } = usePracticeStore.getState();
  const pending = pendingPlans[profileId];
  if (!pending || READ_ONLY) return;
  try {
    const snap = await savePlan(profileId, toPlanInput(pending));
    if (snap.plan) storePlan(profileId, snap.plan, true);
  } catch {
  }
}

export function useGoals(profileId: string | null) {
  const plan = usePracticeStore((s) => (profileId ? s.plans[profileId] ?? null : null));
  const snapshot = usePracticeStore((s) => (profileId ? s.snapshots[profileId] ?? null : null));
  const pending = usePracticeStore((s) => (profileId ? Boolean(s.pendingPlans[profileId]) : false));

  const query = useQuery({
    queryKey: ["goals", profileId],
    enabled: Boolean(profileId),
    staleTime: 30_000,
    refetchInterval: 90_000,
    queryFn: async () => {
      const id = profileId as string;
      await syncPendingPlan(id);
      const snap = await fetchGoals(id);
      usePracticeStore.getState().applySnapshot(id, snap);
      return snap;
    },
  });

  return { plan, snapshot, pending, isLoading: query.isLoading && !plan, offline: query.isError };
}
