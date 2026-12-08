"use client";

import { useMemo } from "react";
import { badgeStates, type BadgeStats } from "@/lib/achievements";
import { starsFor, useMounted, useMyMastery } from "@/lib/journey";
import { streakFrom, useWallet } from "@/lib/rewards";
import { useAppStore } from "@/lib/store";
import { checkpointId, PATH_ORDER, UNITS } from "@/modules/path/curriculum";

/** everything the badges, profile and leagues pages count from */
export function useBadgeStats() {
  const mounted = useMounted();
  const stored = useAppStore((s) => s.summary);
  const localDone = useAppStore((s) => s.completedRoutineIds);
  const mastery = useMyMastery();
  const wallet = useWallet();

  const summary = mounted ? stored : null;
  return useMemo(() => {
    const done = new Set([...(summary?.routines_completed ?? []), ...(mounted ? localDone : [])]);
    const stars = Object.values(mastery).map((m) => starsFor(m));
    const stats: BadgeStats = {
      streak: mounted ? streakFrom(summary?.xp_by_day, wallet.frozenDays, summary?.current_streak ?? 0) : 0,
      longest: summary?.longest_streak ?? 0,
      totalXp: summary?.total_xp ?? 0,
      collected: stars.filter((s) => s > 0).length,
      shiny: stars.filter((s) => s === 3).length,
      lessons: PATH_ORDER.filter((id) => done.has(id)).length,
      units: UNITS.filter((u) => done.has(checkpointId(u))).length,
      bestCombo: wallet.bestCombo,
      perfectQuizzes: wallet.perfectQuizzes,
      languages: wallet.languages.length,
      earlyBird: wallet.earlyBird,
      nightOwl: wallet.nightOwl,
      tier: wallet.tier,
    };
    return { stats, badges: badgeStates(stats), starsTotal: stars.reduce<number>((a, b) => a + b, 0) };
  }, [summary, localDone, mastery, wallet, mounted]);
}
