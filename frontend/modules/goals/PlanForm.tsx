"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Counter } from "@/components/form/Counter";
import { Field, describedBy } from "@/components/form/Field";
import { ChipChecks, ChoiceCards, WeekdayPicker } from "@/components/form/choices";
import { Switch, TextArea, TextInput } from "@/components/form/inputs";
import { Slider } from "@/components/form/Slider";
import { addDays, dayKey, formatMinutes, shortDate } from "@/lib/dates";
import { usePracticeStore } from "@/lib/practice-store";
import { allowWrite } from "@/lib/site-status";
import { useAppStore } from "@/lib/store";
import { fetchProgress } from "@/services/api";
import { savePlan, type LearningPlan, type PlanInput } from "@/services/goals";
import {
  FOCUS_OPTIONS,
  HEADLINE_IDEAS,
  LEVEL_OPTIONS,
  accuracyCaption,
  minutesCaption,
  planEnd,
  sessionsInPlan,
  weekdaysLabel,
} from "./plan-copy";
import { PlanCard } from "./PlanCard";
import { toPlanInput } from "./useGoals";

const STEPS = [
  { id: "why", label: "the why" },
  { id: "pace", label: "the pace" },
  { id: "bar", label: "the bar" },
  { id: "check", label: "check it" },
] as const;

const MOTIVATION_MAX = 280;
const MAX_START_AHEAD = 30;

type Props = {
  profileId: string;
  ownerName: string;
  existing: LearningPlan | null;
  currentAccuracy: number | null;
  onSaved: (synced: boolean) => void;
};

function blankPlan(): PlanInput {
  return {
    headline: "",
    motivation: "",
    focus_areas: [],
    level: "new",
    daily_minutes: 15,
    target_accuracy: 80,
    signs_per_day: 5,
    plan_days: 30,
    practice_days: [0, 1, 2, 3, 4],
    start_date: dayKey(),
    reminder_time: null,
  };
}

export function PlanForm({ profileId, ownerName, existing, currentAccuracy, onSaved }: Props) {
  const queryClient = useQueryClient();
  const applySummary = useAppStore((s) => s.applyProgressSummary);
  const currentProfileId = useAppStore((s) => s.currentProfileId);

  const [plan, setPlan] = useState<PlanInput>(() => (existing ? toPlanInput(existing) : blankPlan()));
  const [reminderOn, setReminderOn] = useState(Boolean(existing?.reminder_time));
  const [reminderTime, setReminderTime] = useState(existing?.reminder_time ?? "18:30");
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(existing ? STEPS.length - 1 : 0);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const today = dayKey();
  const earliestStart = existing && existing.start_date < today ? existing.start_date : today;
  const latestStart = addDays(today, MAX_START_AHEAD);

  const set = <K extends keyof PlanInput>(key: K, value: PlanInput[K]) =>
    setPlan((p) => ({ ...p, [key]: value }));

  const errors = {
    headline:
      plan.headline.trim().length < 3
        ? "give it a few words, even a rough idea helps."
        : plan.headline.length > 80
          ? "keep it under 80 characters."
          : null,
    motivation: plan.motivation.length > MOTIVATION_MAX ? `trim it to ${MOTIVATION_MAX} characters.` : null,
    focus: plan.focus_areas.length === 0 ? "pick at least one area to start with." : null,
    days: plan.practice_days.length === 0 ? "pick at least one day." : null,
    start:
      !plan.start_date || plan.start_date < earliestStart
        ? "the plan can't start in the past."
        : plan.start_date > latestStart
          ? `start within the next ${MAX_START_AHEAD} days.`
          : null,
    reminder: reminderOn && !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminderTime) ? "pick a time." : null,
  };

  const stepErrors: Record<number, (keyof typeof errors)[]> = {
    0: ["headline", "motivation", "focus"],
    1: ["days", "start"],
    2: ["reminder"],
    3: [],
  };
  const stepValid = (i: number) => stepErrors[i].every((k) => !errors[k]);
  const err = (k: keyof typeof errors) => (showErrors ? errors[k] : null);

  const finalPlan: PlanInput = { ...plan, reminder_time: reminderOn ? reminderTime : null };

  function go(to: number) {
    setStep(to);
    setReached((r) => Math.max(r, to));
    setShowErrors(false);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function next() {
    if (!stepValid(step)) {
      setShowErrors(true);
      const first = stepErrors[step].find((k) => errors[k]);
      if (first) document.getElementById(`plan-${first}`)?.focus();
      return;
    }
    go(step + 1);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    const broken = [0, 1, 2].find((i) => !stepValid(i));
    if (broken !== undefined) {
      go(broken);
      setShowErrors(true);
      return;
    }
    if (!allowWrite("save-plan")) return;
    setBusy(true);
    const { storePlan, applySnapshot } = usePracticeStore.getState();
    const stamp = new Date().toISOString();
    try {
      const snap = await savePlan(profileId, finalPlan);
      applySnapshot(profileId, snap);
      if (snap.plan) storePlan(profileId, snap.plan, true);
      const progress = await fetchProgress(profileId);
      if (progress?.summary && profileId === currentProfileId) applySummary(progress.summary);
      queryClient.invalidateQueries({ queryKey: ["goals", profileId] });
      onSaved(true);
    } catch {
      storePlan(
        profileId,
        { ...finalPlan, profile_id: profileId, created_at: existing?.created_at ?? stamp, updated_at: stamp },
        false,
      );
      onSaved(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:gap-14">
      <div ref={topRef} className="flex min-w-0 scroll-mt-28 flex-col gap-8">
        <ol className="flex items-center gap-2">
          {STEPS.map((s, i) => {
            const active = i === step;
            const open = i <= reached;
            return (
              <li key={s.id} className="flex flex-1 flex-col gap-2">
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => go(i)}
                  aria-current={active ? "step" : undefined}
                  className="group flex flex-col gap-2 text-left disabled:cursor-default"
                >
                  <span
                    className={`h-1 rounded-full transition-colors ${
                      i < step ? "bg-ink" : active ? "bg-brand-500" : open ? "bg-ink/40" : "bg-surface-deep"
                    }`}
                  />
                  <span
                    className={`text-xs transition ${
                      active ? "font-medium text-ink" : open ? "text-ink-soft group-hover:text-ink" : "text-ink-faint"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {step === 0 && (
          <section className="flex flex-col gap-7">
            <Field
              id="plan-headline"
              label="what do you want to be able to sign?"
              error={err("headline")}
              aside={`${plan.headline.length}/80`}
            >
              <TextInput
                id="plan-headline"
                value={plan.headline}
                maxLength={80}
                onChange={(e) => set("headline", e.target.value)}
                invalid={!!err("headline")}
                aria-describedby={describedBy("plan-headline", err("headline"))}
                placeholder="something you'd actually use"
                autoFocus={!existing}
              />
              <div className="flex flex-wrap gap-1.5">
                {HEADLINE_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => set("headline", idea)}
                    className="rounded-lg border border-dashed border-ink/20 px-2.5 py-1 text-xs text-ink-soft transition hover:border-ink/40 hover:bg-white hover:text-ink"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </Field>

            <Field
              id="plan-motivation"
              label="why does it matter to you?"
              optional
              error={err("motivation")}
              hint="only you see this. it's nice to read back on a slow day."
              aside={
                <span className={plan.motivation.length > MOTIVATION_MAX ? "text-rose-600" : ""}>
                  {MOTIVATION_MAX - plan.motivation.length}
                </span>
              }
            >
              <TextArea
                id="plan-motivation"
                value={plan.motivation}
                onChange={(e) => set("motivation", e.target.value)}
                invalid={!!err("motivation")}
                aria-describedby={describedBy("plan-motivation", err("motivation"), true)}
                placeholder="my nephew is deaf and i want to talk with him, not through his mum."
              />
            </Field>

            <Field
              id="plan-focus"
              label="where do you want to start?"
              as="fieldset"
              error={err("focus")}
              hint="pick as many as you like. routines from these show up first."
            >
              <div id="plan-focus" tabIndex={-1} className="outline-none">
                <ChipChecks
                  values={plan.focus_areas}
                  options={FOCUS_OPTIONS}
                  onChange={(v) => set("focus_areas", v)}
                  describedBy={describedBy("plan-focus", err("focus"), true)}
                />
              </div>
            </Field>

            <Field id="plan-level" label="how much do you know already?" as="fieldset">
              <ChoiceCards name="level" value={plan.level} options={LEVEL_OPTIONS} onChange={(v) => set("level", v)} />
            </Field>
          </section>
        )}

        {step === 1 && (
          <section className="flex flex-col gap-8">
            <Field id="plan-minutes" label="minutes per practice day" hint="the clock runs while you're on a practice page with the tab open.">
              <Slider
                id="plan-minutes"
                value={plan.daily_minutes}
                min={5}
                max={60}
                step={5}
                onChange={(v) => set("daily_minutes", v)}
                format={(v) => (
                  <>
                    {v}
                    <span className="ml-1 text-lg font-medium text-ink-faint">min</span>
                  </>
                )}
                caption={minutesCaption}
                marks={[
                  { value: 5, label: "5" },
                  { value: 15, label: "15" },
                  { value: 30, label: "30" },
                  { value: 45, label: "45" },
                  { value: 60, label: "60" },
                ]}
                describedBy="plan-minutes-hint"
              />
            </Field>

            <Field
              id="plan-days"
              label="which days?"
              as="fieldset"
              error={err("days")}
              aside={weekdaysLabel(plan.practice_days)}
              hint="rest days don't break your plan streak."
            >
              <div id="plan-days" tabIndex={-1} className="outline-none">
                <WeekdayPicker
                  values={plan.practice_days}
                  onChange={(v) => set("practice_days", v)}
                  describedBy={describedBy("plan-days", err("days"), true)}
                />
              </div>
            </Field>

            <div className="grid gap-8 sm:grid-cols-2">
              <Field id="plan-length" label="how long should the plan run?" hint={`ends ${shortDate(planEnd(plan))}`}>
                <Counter
                  id="plan-length"
                  value={plan.plan_days}
                  min={7}
                  max={180}
                  unit={(v) => (v === 1 ? "day" : "days")}
                  onChange={(v) => set("plan_days", v)}
                  presets={[
                    { value: 14, label: "2 weeks" },
                    { value: 30, label: "a month" },
                    { value: 60, label: "2 months" },
                    { value: 90, label: "3 months" },
                  ]}
                  describedBy="plan-length-hint"
                />
              </Field>

              <Field id="plan-start" label="starting" error={err("start")}>
                <TextInput
                  id="plan-start"
                  type="date"
                  value={plan.start_date}
                  min={earliestStart}
                  max={latestStart}
                  onChange={(e) => set("start_date", e.target.value)}
                  invalid={!!err("start")}
                  aria-describedby={describedBy("plan-start", err("start"))}
                  className="w-auto"
                />
                <div className="flex gap-1.5">
                  {[
                    { label: "today", value: today },
                    { label: "tomorrow", value: addDays(today, 1) },
                    { label: "next monday", value: addDays(today, (8 - new Date().getDay()) % 7 || 7) },
                  ].map((o) => (
                    <button
                      key={o.label}
                      type="button"
                      onClick={() => set("start_date", o.value)}
                      aria-pressed={plan.start_date === o.value}
                      className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                        plan.start_date === o.value
                          ? "border-ink bg-ink text-white"
                          : "border-ink/10 bg-white text-ink-soft hover:border-ink/30 hover:text-ink"
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="flex flex-col gap-8">
            <Field
              id="plan-accuracy"
              label="accuracy you're aiming for"
              hint="how closely your hand shape matches the reference, averaged over your attempts."
            >
              <div className="pt-4">
                <Slider
                  id="plan-accuracy"
                  value={plan.target_accuracy}
                  min={50}
                  max={100}
                  onChange={(v) => set("target_accuracy", v)}
                  format={(v) => `${v}%`}
                  caption={accuracyCaption}
                  reference={currentAccuracy !== null ? { value: currentAccuracy, label: `you now · ${currentAccuracy}%` } : null}
                  marks={[
                    { value: 50, label: "50" },
                    { value: 70, label: "70" },
                    { value: 85, label: "85" },
                    { value: 100, label: "100" },
                  ]}
                  describedBy="plan-accuracy-hint"
                />
              </div>
            </Field>

            <Field
              id="plan-signs"
              label="clean signs per day"
              hint="a sign counts once the tracker marks it correct. this also sets your daily goal on the learn page."
            >
              <Counter
                id="plan-signs"
                value={plan.signs_per_day}
                min={1}
                max={50}
                unit={(v) => (v === 1 ? "sign" : "signs")}
                onChange={(v) => set("signs_per_day", v)}
                describedBy="plan-signs-hint"
              />
            </Field>

            <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-white p-5">
              <Switch
                id="plan-reminder-toggle"
                checked={reminderOn}
                onChange={setReminderOn}
                label="nudge me if i haven't practised"
                detail="a quiet note in the app at this time, only on practice days you haven't hit yet."
              />
              {reminderOn && (
                <Field id="plan-reminder" label="at" error={err("reminder")}>
                  <TextInput
                    id="plan-reminder"
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    invalid={!!err("reminder")}
                    aria-describedby={describedBy("plan-reminder", err("reminder"))}
                    className="w-36"
                  />
                </Field>
              )}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="flex flex-col gap-5">
            <p className="font-display text-2xl leading-snug md:text-3xl">
              {plan.daily_minutes} minutes, {weekdaysLabel(plan.practice_days)}, for {plan.plan_days} days. aiming for{" "}
              {plan.target_accuracy}% accuracy and {plan.signs_per_day} clean {plan.signs_per_day === 1 ? "sign" : "signs"} a day.
            </p>
            <p className="text-ink-soft">
              that&apos;s {sessionsInPlan(plan)} sessions and roughly{" "}
              {formatMinutes(sessionsInPlan(plan) * plan.daily_minutes * 60)} of practice in total. you can change any of it
              later, the plan bends, it doesn&apos;t break.
            </p>
            <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
              {STEPS.slice(0, 3).map((s, i) => (
                <li key={s.id} className="flex items-center justify-between px-5 py-3.5 text-sm">
                  <span className="text-ink-soft">{s.label}</span>
                  <button type="button" onClick={() => go(i)} className="font-medium text-ink underline-offset-4 hover:underline">
                    edit
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-ink/10 pt-6">
          {step > 0 ? (
            <Button type="button" variant="ghost" onClick={() => go(step - 1)}>
              back
            </Button>
          ) : (
            <span className="text-xs text-ink-faint">step 1 of {STEPS.length}</span>
          )}
          <Button type="submit" size="lg" disabled={busy}>
            {step < STEPS.length - 1 ? "continue" : busy ? "saving…" : existing ? "update plan" : "start the plan"}
          </Button>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <PlanCard plan={finalPlan} owner={ownerName} />
      </aside>
    </form>
  );
}
