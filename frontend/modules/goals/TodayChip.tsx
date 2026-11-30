"use client";

import Link from "next/link";
import { selectSession, useAuthStore, useHydrated } from "@/lib/auth-store";
import { dayKey, weekdayIndex } from "@/lib/dates";
import { secondsOn, usePracticeStore } from "@/lib/practice-store";
import { useAppStore } from "@/lib/store";
import { MinutesRing } from "./MinutesRing";
import { useGoals } from "./useGoals";

export function TodayChip() {
  const hydrated = useHydrated();
  const session = useAuthStore(selectSession);
  const profileId = useAppStore((s) => s.currentProfileId);
  const { plan } = useGoals(session ? profileId : null);
  const seconds = usePracticeStore((s) => secondsOn(s, profileId, dayKey()));

  if (!hydrated || !session) return null;

  if (!plan) {
    return (
      <Link
        href="/goals"
        className="hidden items-center gap-1.5 rounded-full border border-dashed border-ink/25 px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-ink/50 hover:text-ink sm:flex"
      >
        set a goal
      </Link>
    );
  }

  const minutes = Math.floor(seconds / 60);
  const target = plan.daily_minutes;
  const restDay = !plan.practice_days.includes(weekdayIndex(dayKey()));
  const met = minutes >= target;

  return (
    <Link
      href="/progress"
      title={restDay ? "rest day, practice still counts" : `${minutes} of ${target} minutes today`}
      className="group flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-sm shadow-soft ring-1 ring-ink/5 transition hover:ring-ink/20"
    >
      <MinutesRing value={minutes} target={target} size={28} label={`${minutes} of ${target} minutes today`}>
        {met && <span className="text-[10px] text-ink">✓</span>}
      </MinutesRing>
      <span className="tabular-nums">
        <span className="font-semibold text-ink">{minutes}</span>
        <span className="text-ink-faint">/{target}</span>
        <span className="ml-1 hidden text-xs text-ink-faint lg:inline">{restDay && minutes === 0 ? "rest day" : "min"}</span>
      </span>
    </Link>
  );
}
