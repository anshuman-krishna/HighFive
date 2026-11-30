"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback } from "react";
import { Button } from "@/components/Button";
import { selectSession, useAuthStore } from "@/lib/auth-store";
import { addDays, dayKey, daysBetween, formatMinutes, shortDate, weekdayIndex } from "@/lib/dates";
import { usePracticeStore } from "@/lib/practice-store";
import { selectCurrentProfile, useAppStore } from "@/lib/store";
import { RequireAuth } from "@/modules/auth/RequireAuth";
import { ManualLog } from "@/modules/goals/ManualLog";
import { MinutesRing } from "@/modules/goals/MinutesRing";
import { PracticeCalendar } from "@/modules/goals/PracticeCalendar";
import { FOCUS_OPTIONS, planEnd, sessionsUntil } from "@/modules/goals/plan-copy";
import { useGoals } from "@/modules/goals/useGoals";
import { WeekStrip } from "@/modules/goals/WeekStrip";
import { AVATAR_BG, initialOf } from "@/modules/profile/avatar";
import type { LearningPlan } from "@/services/goals";

export default function ProgressPage() {
  return (
    <RequireAuth>
      <Suspense>
        <ProgressInner />
      </Suspense>
    </RequireAuth>
  );
}

function ProgressInner() {
  const params = useSearchParams();
  const session = useAuthStore(selectSession);
  const profile = useAppStore(selectCurrentProfile);
  const summary = useAppStore((s) => s.summary);
  const { plan, pending, isLoading } = useGoals(profile?.id ?? null);
  const log = usePracticeStore((s) => (profile ? s.log[profile.id] : undefined));
  const snapshot = usePracticeStore((s) => (profile ? s.snapshots[profile.id] : undefined));

  const secondsFor = useCallback(
    (day: string) =>
      Math.max(log?.[day] ?? 0, snapshot?.history.find((h) => h.date === day)?.seconds ?? 0),
    [log, snapshot],
  );

  if (!profile) {
    return (
      <div className="container-page py-16 text-ink-soft">pick a profile from the top right to see progress.</div>
    );
  }

  const saved = params.get("saved");
  const today = dayKey();
  const todayMinutes = Math.floor(secondsFor(today) / 60);
  const isOwn = profile.id === session?.account.profile_id;

  return (
    <div className="container-page flex flex-col gap-8 py-10 md:py-14">
      {saved && (
        <p
          role="status"
          className={`rounded-2xl px-5 py-3 text-sm ${
            saved === "1" ? "bg-accent-mint/30 text-ink" : "bg-accent-sun/40 text-ink"
          }`}
        >
          {saved === "1"
            ? "plan saved. the counter next to your profile now tracks against it."
            : "plan saved on this device. it'll sync once the server is reachable again."}
        </p>
      )}

      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl font-display text-2xl font-bold shadow-soft ${AVATAR_BG[profile.avatar]}`}
          >
            {initialOf(profile.display_name)}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-xs tracking-wide text-ink-faint">
              {isOwn ? "your progress" : `${profile.display_name}'s progress`} · {profile.role}
            </p>
            <h1 className="truncate font-display text-3xl font-bold tracking-tight md:text-4xl">
              {plan ? <>&ldquo;{plan.headline}&rdquo;</> : profile.display_name}
            </h1>
            {plan && (
              <p className="mt-1 text-sm text-ink-soft">
                {planStatusLine(plan, snapshot?.day_of_plan ?? null, today)}
                {pending && <span className="ml-2 pill">not synced yet</span>}
              </p>
            )}
          </div>
        </div>
        {plan && (
          <div className="flex gap-2">
            <Button as={Link} href="/goals" variant="ghost" size="sm">
              edit plan
            </Button>
            <Button as={Link} href="/learn" size="sm">
              practise now
            </Button>
          </div>
        )}
      </header>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-surface-muted" />
          ))}
        </div>
      ) : !plan ? (
        <NoPlan todayMinutes={todayMinutes} isOwn={isOwn} name={profile.display_name} />
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <MinutesCard minutes={todayMinutes} plan={plan} today={today} />
            <SignsCard progress={summary?.daily_goal?.progress ?? 0} target={plan.signs_per_day} />
            <AccuracyCard
              current={summary && summary.total_attempts > 0 ? Math.round(summary.avg_accuracy * 100) : null}
              target={plan.target_accuracy}
              attempts={summary?.total_attempts ?? 0}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
              <WeekStrip secondsFor={secondsFor} targetMinutes={plan.daily_minutes} practiceDays={plan.practice_days} />
            </div>
            <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
              <PracticeCalendar
                secondsFor={secondsFor}
                targetMinutes={plan.daily_minutes}
                planStart={plan.start_date}
                planEnd={planEnd(plan)}
              />
            </div>
          </section>

          <PlanTimeline plan={plan} secondsFor={secondsFor} today={today} />

          <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <div className="flex flex-col gap-4 rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
              <h2 className="font-display text-lg font-semibold">the long view</h2>
              <dl className="grid grid-cols-2 gap-3">
                <Stat label="streak" value={`${summary?.current_streak ?? 0}d`} />
                <Stat label="best streak" value={`${summary?.longest_streak ?? 0}d`} />
                <Stat label="level" value={String(summary?.level ?? 0)} />
                <Stat label="total xp" value={String(summary?.total_xp ?? 0)} />
              </dl>
              {plan.motivation && (
                <blockquote className="border-l-2 border-ink pl-4 text-sm italic leading-relaxed text-ink-soft">
                  {plan.motivation}
                </blockquote>
              )}
              <p className="text-xs text-ink-faint">
                focusing on{" "}
                {FOCUS_OPTIONS.filter((f) => plan.focus_areas.includes(f.value))
                  .map((f) => f.label)
                  .join(", ")}
              </p>
            </div>
            <div className="rounded-3xl border border-dashed border-ink/15 bg-surface p-6">
              <ManualLog profileId={profile.id} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function planStatusLine(plan: LearningPlan, dayOfPlan: number | null, today: string): string {
  const end = planEnd(plan);
  if (today < plan.start_date) {
    const wait = daysBetween(today, plan.start_date);
    return `starts ${wait === 1 ? "tomorrow" : `in ${wait} days`}, ${shortDate(plan.start_date)}`;
  }
  if (today > end) return `finished ${shortDate(end)}. time for a new plan?`;
  const day = dayOfPlan || daysBetween(plan.start_date, today) + 1;
  return `day ${day} of ${plan.plan_days} · ends ${shortDate(end)}`;
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex flex-col rounded-3xl border border-ink/5 bg-white p-6 shadow-soft ${className}`}>{children}</div>;
}

function MinutesCard({ minutes, plan, today }: { minutes: number; plan: LearningPlan; today: string }) {
  const target = plan.daily_minutes;
  const left = Math.max(target - minutes, 0);
  const rest = !plan.practice_days.includes(weekdayIndex(today));
  return (
    <Card className="items-start gap-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-faint">minutes today</span>
      <div className="flex w-full items-center gap-5">
        <MinutesRing value={minutes} target={target} size={104} stroke={9} label={`${minutes} of ${target} minutes`}>
          <span className="text-center leading-none">
            <span className="block font-display text-3xl font-bold tabular-nums">{minutes}</span>
            <span className="text-xs text-ink-faint">of {target}</span>
          </span>
        </MinutesRing>
        <p className="text-sm leading-relaxed text-ink-soft">
          {left === 0
            ? "done for today. anything extra is a bonus."
            : rest
              ? "rest day. no pressure, but minutes still count."
              : minutes === 0
                ? `nothing yet. ${target} minutes on any practice page does it.`
                : `${left} more ${left === 1 ? "minute" : "minutes"} to go.`}
        </p>
      </div>
    </Card>
  );
}

function SignsCard({ progress, target }: { progress: number; target: number }) {
  const shown = Math.min(progress, target);
  return (
    <Card className="gap-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-faint">clean signs today</span>
      <p className="font-display text-5xl font-bold leading-none tabular-nums">
        {progress}
        <span className="text-2xl text-ink-faint">/{target}</span>
      </p>
      {target <= 20 ? (
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: target }, (_, i) => (
            <span
              key={i}
              className={`h-3 w-3 rounded-[3px] transition-colors duration-500 ${i < shown ? "bg-ink" : "bg-surface-deep"}`}
            />
          ))}
        </div>
      ) : (
        <div className="h-2 overflow-hidden rounded-full bg-surface-deep">
          <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${(shown / target) * 100}%` }} />
        </div>
      )}
      <p className="mt-auto text-sm text-ink-soft">
        {progress >= target ? "daily goal met." : "a sign counts when the tracker marks it correct."}
      </p>
    </Card>
  );
}

function AccuracyCard({ current, target, attempts }: { current: number | null; target: number; attempts: number }) {
  const pos = (v: number) => `${((Math.max(50, Math.min(100, v)) - 50) / 50) * 100}%`;
  const gap = current === null ? null : target - current;
  return (
    <Card className="gap-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-faint">average accuracy</span>
      <p className="font-display text-5xl font-bold leading-none tabular-nums">
        {current === null ? "–" : `${current}%`}
        <span className="ml-2 text-base font-medium text-ink-faint">aim {target}%</span>
      </p>
      <div className="relative mt-2 h-8">
        <div className="absolute inset-x-0 top-3 h-2 rounded-full bg-surface-deep" />
        {current !== null && (
          <div className="absolute left-0 top-3 h-2 rounded-full bg-brand-400" style={{ width: pos(current) }} />
        )}
        <div className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: pos(target) }}>
          <span className="h-8 w-0.5 rounded-full bg-ink" />
        </div>
        <span className="absolute -bottom-3 left-0 text-[10px] text-ink-faint">50</span>
        <span className="absolute -bottom-3 right-0 text-[10px] text-ink-faint">100</span>
      </div>
      <p className="mt-auto text-sm text-ink-soft">
        {current === null
          ? "no attempts yet. try a routine and this fills in."
          : gap !== null && gap <= 0
            ? `on target across ${attempts} attempts.`
            : `${gap} points to go. slow, deliberate shapes help more than speed.`}
      </p>
    </Card>
  );
}

function PlanTimeline({
  plan,
  secondsFor,
  today,
}: {
  plan: LearningPlan;
  secondsFor: (d: string) => number;
  today: string;
}) {
  const end = planEnd(plan);
  const elapsed = today < plan.start_date ? 0 : Math.min(daysBetween(plan.start_date, today) + 1, plan.plan_days);
  const planned = sessionsUntil(plan, today);
  let kept = 0;
  let total = 0;
  for (let i = 0; i < elapsed; i += 1) {
    const d = addDays(plan.start_date, i);
    const secs = secondsFor(d);
    total += secs;
    if (plan.practice_days.includes(weekdayIndex(d)) && secs >= plan.daily_minutes * 60) kept += 1;
  }
  const ratio = planned ? kept / planned : 1;
  const pace =
    planned === 0
      ? "nothing due yet"
      : ratio >= 0.8
        ? "on pace"
        : ratio >= 0.5
          ? "a little behind"
          : "behind, shorter sessions still count";

  return (
    <section className="rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">the plan so far</h2>
        <span className={`pill ${ratio >= 0.8 ? "bg-accent-mint/40 text-ink" : ratio >= 0.5 ? "bg-accent-sun/50 text-ink" : "bg-rose-100 text-rose-700"}`}>
          {pace}
        </span>
      </div>
      <div className="mt-5 flex items-center gap-3 text-xs text-ink-faint">
        <span className="tabular-nums">{shortDate(plan.start_date)}</span>
        <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-surface-deep">
          <div className="h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${(elapsed / plan.plan_days) * 100}%` }} />
        </div>
        <span className="tabular-nums">{shortDate(end)}</span>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="days in" value={`${elapsed}/${plan.plan_days}`} />
        <Stat label="sessions kept" value={`${kept}/${planned}`} />
        <Stat label="time practised" value={formatMinutes(total)} />
        <Stat label="days left" value={String(Math.max(plan.plan_days - elapsed, 0))} />
      </dl>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-muted px-4 py-3">
      <dt className="text-[10px] uppercase tracking-widest text-ink-faint">{label}</dt>
      <dd className="font-display text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function NoPlan({ todayMinutes, isOwn, name }: { todayMinutes: number; isOwn: boolean; name: string }) {
  return (
    <section className="grid gap-6 rounded-3xl border border-dashed border-ink/15 bg-white p-8 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <h2 className="font-display text-2xl font-bold">{isOwn ? "no plan yet." : `${name} doesn't have a plan yet.`}</h2>
        <p className="mt-2 max-w-lg text-ink-soft">
          set minutes, days and an accuracy target, and this page turns into a tracker. {todayMinutes > 0 && (
            <>you&apos;ve already got {todayMinutes} {todayMinutes === 1 ? "minute" : "minutes"} on the clock today.</>
          )}
        </p>
      </div>
      <Button as={Link} href="/goals" size="lg">
        make a plan
      </Button>
    </section>
  );
}
