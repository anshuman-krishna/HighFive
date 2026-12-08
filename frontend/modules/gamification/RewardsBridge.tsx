"use client";

import { useEffect, useRef } from "react";
import { addDays, dayKey } from "@/lib/dates";
import { leagueTable, useRewards, walletNow, weekOf, weekXp } from "@/lib/rewards";
import { useSignLanguage } from "@/lib/sign-language";
import { useAppStore } from "@/lib/store";

/** turns what happens around the site into fives, freezes and league results */
export function RewardsBridge() {
  const events = useAppStore((s) => s.eventQueue);
  const summary = useAppStore((s) => s.summary);
  const pid = useAppStore((s) => s.currentProfileId);
  const lang = useSignLanguage((s) => s.lang);
  const seen = useRef(new Set<number>());

  useEffect(() => {
    void useRewards.persist.rehydrate();
  }, []);

  // xp turns into fives (and league points while a boost is running)
  useEffect(() => {
    for (const e of events) {
      if (seen.current.has(e.id)) continue;
      seen.current.add(e.id);
      if (e.kind === "xp" && e.xp) useRewards.getState().logXp(e.xp);
      if (e.kind === "achievement") useRewards.getState().earn(25, `badge: ${e.achievement?.title ?? "new badge"}`);
      if (e.kind === "levelup") useRewards.getState().earn(20, `level ${e.level ?? ""}`);
    }
  }, [events]);

  useEffect(() => {
    useRewards.getState().noteLanguage(lang);
  }, [lang, pid]);

  // a streak freeze steps in for a missed yesterday, all by itself
  useEffect(() => {
    const xp = summary?.xp_by_day;
    if (!xp || !useRewards.persist.hasHydrated()) return;
    const today = dayKey();
    const y = addDays(today, -1);
    const before = addDays(today, -2);
    const w = walletNow();
    const active = (d: string) => (xp[d] ?? -1) >= 0 || w.frozenDays.includes(d);
    if (!active(y) && active(before) && w.freezes > 0) {
      useRewards.getState().useFreezeFor(y);
      useAppStore.getState().pushEvent({ kind: "streak", message: "a streak freeze covered yesterday 🧊" });
    }
  }, [summary?.xp_by_day, pid]);

  // a new week settles last week's league
  useEffect(() => {
    if (!summary || !useRewards.persist.hasHydrated()) return;
    const thisWeek = weekOf(dayKey());
    const w = walletNow();
    if (w.tierWeek === thisWeek) return;
    if (!w.tierWeek) {
      useRewards.getState().settleLeague(thisWeek, 8, 15);
      return;
    }
    const lastWeek = addDays(thisWeek, -7);
    const sunday = new Date(`${addDays(thisWeek, -1)}T23:59:00`);
    const table = leagueTable(lastWeek, w.tier, { name: "you", xp: weekXp(summary.xp_by_day, w.bonusXpByDay, lastWeek) }, sunday);
    const rank = table.findIndex((r) => r.you) + 1;
    useRewards.getState().settleLeague(thisWeek, rank, table.length);
    if (rank <= 5) useAppStore.getState().pushEvent({ kind: "nudge", message: `league: you finished #${rank} and moved up!` });
  }, [summary, pid]);

  return null;
}
