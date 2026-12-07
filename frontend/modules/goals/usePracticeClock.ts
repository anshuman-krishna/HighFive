"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { addDays, dayKey, weekdayIndex } from "@/lib/dates";
import { secondsOn, usePracticeStore } from "@/lib/practice-store";
import { useAppStore } from "@/lib/store";
import { READ_ONLY } from "@/lib/site-status";
import { postPractice } from "@/services/goals";
import { HttpFailure } from "@/services/http";

const PRACTICE_ROUTES = ["/learn", "/mirror", "/live", "/alphabet", "/study", "/play"];
const TICK_MS = 5_000;
// longer gaps mean the laptop slept or the tab was throttled, don't count them
const MAX_TICK_SECONDS = 10;
const SYNC_MS = 30_000;
const NUDGE_CHECK_MS = 60_000;

export function isPracticeRoute(pathname: string): boolean {
  return PRACTICE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

let syncing = false;

export async function syncPractice() {
  // minutes keep adding up on the device; they sync once writes are back
  if (syncing || READ_ONLY) return;
  syncing = true;
  try {
    const store = usePracticeStore.getState();
    const outbox = store.drainBuffer();
    for (const entry of outbox) {
      try {
        const snap = await postPractice(entry.profileId, entry);
        usePracticeStore.getState().resolveOutbox(entry.key);
        usePracticeStore.getState().applySnapshot(entry.profileId, snap);
      } catch (err) {
        const status = err instanceof HttpFailure ? err.detail.status : undefined;
        // the server will never take these (unknown or local-only profile), stop retrying
        if (status === 404 || status === 422) {
          usePracticeStore.getState().resolveOutbox(entry.key);
          continue;
        }
        break;
      }
    }
  } finally {
    syncing = false;
  }
}

function nudgeKey(profileId: string) {
  return `highfive:nudged:${profileId}`;
}

function maybeNudge(profileId: string) {
  const state = usePracticeStore.getState();
  const plan = state.plans[profileId];
  if (!plan?.reminder_time) return;

  const today = dayKey();
  const end = addDays(plan.start_date, plan.plan_days - 1);
  if (today < plan.start_date || today > end) return;
  if (!plan.practice_days.includes(weekdayIndex(today))) return;

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (hhmm < plan.reminder_time) return;

  const left = plan.daily_minutes - Math.floor(secondsOn(state, profileId, today) / 60);
  if (left <= 0) return;

  try {
    if (window.localStorage.getItem(nudgeKey(profileId)) === today) return;
    window.localStorage.setItem(nudgeKey(profileId), today);
  } catch {
    return;
  }
  useAppStore.getState().pushEvent({
    kind: "nudge",
    message: `${left} min left on today's plan. even five helps.`,
  });
}

export function usePracticeClock() {
  const pathname = usePathname();
  const profileId = useAppStore((s) => s.currentProfileId);

  useEffect(() => {
    if (!profileId || !isPracticeRoute(pathname)) return;
    let last = Date.now();

    const credit = () => {
      const now = Date.now();
      const seconds = Math.min((now - last) / 1000, MAX_TICK_SECONDS);
      last = now;
      if (document.visibilityState === "visible") {
        usePracticeStore.getState().addSeconds(profileId, seconds);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") last = Date.now();
      else credit();
    };

    const id = window.setInterval(credit, TICK_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      credit();
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname, profileId]);

  useEffect(() => {
    const run = () => void syncPractice();
    const id = window.setInterval(run, SYNC_MS);
    window.addEventListener("online", run);
    window.addEventListener("pagehide", run);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("online", run);
      window.removeEventListener("pagehide", run);
    };
  }, []);

  useEffect(() => {
    if (!profileId) return;
    const check = () => maybeNudge(profileId);
    check();
    const id = window.setInterval(check, NUDGE_CHECK_MS);
    return () => window.clearInterval(id);
  }, [profileId]);
}
