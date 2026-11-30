"use client";

import { Button } from "@/components/Button";
import { AchievementShelf } from "@/modules/gamification/AchievementShelf";
import type { StepScore } from "./StepView";
import type { Routine } from "@/services/api";

type Props = {
  routine: Routine;
  attempts: number;
  avgAccuracy: number;
  perStep: StepScore[];
  onPlayAgain: () => void;
  onExit: () => void;
};

export function CompletionScreen({
  routine,
  attempts,
  avgAccuracy,
  perStep,
  onPlayAgain,
  onExit,
}: Props) {
  const pct = Math.round(avgAccuracy * 100);
  const ranked = [...perStep].sort((a, b) => a.accuracy - b.accuracy);
  const weakest = ranked[0];
  const weakestPct = weakest ? Math.round(weakest.accuracy * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-ink/5 bg-white p-10 text-center shadow-soft">
        <div className="flex flex-col items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-xl bg-accent-mint/80 font-display text-xl font-bold text-white">
            ✓
          </div>
          <span className="font-mono text-xs tracking-wide text-ink-faint">scenario complete</span>
          <h2 className="font-display text-3xl font-semibold md:text-4xl">{routine.name}</h2>
          <p className="max-w-md text-ink-soft">
            you signed all {routine.steps.length} step{routine.steps.length === 1 ? "" : "s"}. nice
            work, your hand is getting the rhythm.
          </p>
          <dl className="mt-2 flex gap-6 text-left">
            <Stat label="final score" value={`${pct}%`} />
            <Stat label="attempts" value={`${attempts}`} />
            <Stat label="signs" value={`${perStep.length}`} />
          </dl>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button onClick={onPlayAgain} size="lg">
              play again
            </Button>
            <Button onClick={onExit} variant="ghost" size="lg">
              pick another routine
            </Button>
          </div>
        </div>
      </section>

      {perStep.length > 0 && (
        <section className="rounded-2xl border border-ink/5 bg-white p-6 shadow-soft">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-semibold">your detailed score</h3>
            <span className="text-xs uppercase tracking-widest text-ink-faint">
              per sign, with room to grow
            </span>
          </div>
          {weakest && weakestPct < 100 && (
            <p className="mt-2 text-sm text-ink-soft">
              your strongest place to improve is{" "}
              <span className="font-semibold text-ink">{prettyGesture(weakest)}</span>; you landed it
              at {weakestPct}%, so there is about {100 - weakestPct}% to gain. give that one another
              pass next time.
            </p>
          )}
          <ul className="mt-4 flex flex-col gap-2">
            {ranked.map((step, i) => (
              <ScoreRow key={`${step.gestureId}-${i}`} step={step} />
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-ink/5 bg-white p-6 shadow-soft">
        <AchievementShelf />
      </section>
    </div>
  );
}

function ScoreRow({ step }: { step: StepScore }) {
  const pct = Math.round(step.accuracy * 100);
  const room = Math.max(0, 100 - pct);
  const tone =
    pct >= 85 ? "bg-accent-mint" : pct >= 70 ? "bg-brand-400" : "bg-accent-sun";
  return (
    <li className="flex flex-col gap-1 rounded-xl border border-ink/5 bg-surface-muted px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium capitalize">{prettyGesture(step)}</span>
        <span className="font-display text-lg font-semibold">{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-ink-faint">
        {room === 0 ? "perfect form" : `can improve by ${room}%`}
      </span>
    </li>
  );
}

function prettyGesture(step: StepScore): string {
  if (step.prompt && step.prompt.trim().length > 0) return step.prompt;
  return step.gestureId.replace(/_/g, " ");
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-ink-faint">{label}</dt>
      <dd className="font-display text-2xl font-semibold">{value}</dd>
    </div>
  );
}
