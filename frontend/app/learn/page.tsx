"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { PageIntro } from "@/components/PageIntro";
import { starsFor, useJourney, useMyMastery, useWearing } from "@/lib/journey";
import { useAppStore, useStepMachineState } from "@/lib/store";
import { DailyGoalStrip } from "@/modules/gamification/DailyGoal";
import { CompletionScreen } from "@/modules/learning/CompletionScreen";
import { ProgressRibbon } from "@/modules/learning/ProgressRibbon";
import { RoutinePicker } from "@/modules/learning/RoutinePicker";
import { StepView, type StepScore } from "@/modules/learning/StepView";
import {
  buildPath,
  currentNode,
  PATH_ORDER,
  UNITS,
  unlockedAccessories,
  type PathNode,
  type Unit,
} from "@/modules/path/curriculum";
import { DailyQuests } from "@/modules/path/DailyQuests";
import { PathPanel } from "@/modules/path/PathPanel";
import { PathWorld } from "@/modules/path/PathWorld";
import { MilestoneModal, Wardrobe } from "@/modules/path/Wardrobe";
import { fetchRoutines, type Routine } from "@/services/api";

type CompletionStats = {
  attempts: number;
  avgAccuracy: number;
  perStep: StepScore[];
};

type View = "path" | "all";

export default function LearnPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["routines"],
    queryFn: fetchRoutines,
  });

  const [view, setView] = useState<View>("path");
  const [selected, setSelected] = useState<Routine | null>(null);
  const [completion, setCompletion] = useState<CompletionStats | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [milestone, setMilestone] = useState<Unit | null>(null);
  const [homeSignal, setHomeSignal] = useState(0);
  const pathScope = useRef<HTMLDivElement>(null);

  const stepIndex = useStepMachineState((s) => s.stepIndex);
  const stepCount = useStepMachineState((s) => s.stepCount);
  const localDone = useAppStore((s) => s.completedRoutineIds);
  const serverDone = useAppStore((s) => s.summary?.routines_completed);
  const dailyTarget = useAppStore((s) => s.summary?.daily_goal?.target ?? 3);
  const completeRoutine = useAppStore((s) => s.completeRoutine);
  const exitRoutine = useAppStore((s) => s.exitRoutine);
  const currentProfileId = useAppStore((s) => s.currentProfileId);
  const mastery = useMyMastery();
  const wearing = useWearing();

  const done = useMemo(() => new Set([...(serverDone ?? []), ...localDone]), [serverDone, localDone]);
  const nodes = useMemo(() => (data ? buildPath(data, done) : []), [data, done]);
  const current = useMemo(() => currentNode(nodes), [nodes]);
  const focus = nodes.find((n) => n.id === focusId) ?? current ?? nodes[0] ?? null;
  const unlocked = useMemo(() => unlockedAccessories(done), [done]);

  const initialProfileRef = useRef(currentProfileId);
  useEffect(() => {
    if (initialProfileRef.current === currentProfileId) return;
    initialProfileRef.current = currentProfileId;
    setSelected(null);
    setCompletion(null);
    setFocusId(null);
  }, [currentProfileId]);

  const handleSelect = useCallback((routine: Routine) => {
    setSelected(routine);
    setCompletion(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleComplete = useCallback(
    (attempts: number, avgAccuracy: number, perStep: StepScore[]) => {
      if (!selected) return;
      const firstTime = !done.has(selected.id);
      completeRoutine(selected.id);
      useJourney.getState().bump("lesson");
      useAppStore.getState().setMascotMood("celebrating");
      setCompletion({ attempts, avgAccuracy, perStep });
      const unit = UNITS.find((u) => `checkpoint-${u.id}` === selected.id);
      if (unit && firstTime) {
        useAppStore.getState().triggerConfetti();
        setMilestone(unit);
      }
    },
    [selected, completeRoutine, done],
  );

  const handlePlayAgain = useCallback(() => {
    setCompletion(null);
    if (selected) {
      const again = selected;
      setSelected(null);
      requestAnimationFrame(() => setSelected(again));
    }
  }, [selected]);

  const handleExit = useCallback(() => {
    exitRoutine();
    setSelected(null);
    setCompletion(null);
    setFocusId(null);
    setHomeSignal((n) => n + 1);
  }, [exitRoutine]);

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <div className="h-[560px] animate-pulse rounded-[2rem] bg-white/60" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="container-page py-12">
        <div className="hf-panel p-8">
          <p className="text-ink-soft">we couldn&apos;t load the lessons just now.</p>
          <Button onClick={() => refetch()} className="mt-4">
            try again
          </Button>
        </div>
      </div>
    );
  }

  if (selected) {
    return (
      <div className="container-page flex flex-col gap-8 py-12">
        <PageIntro eyebrow="lesson" title={selected.name} body={selected.description} />
        {!completion ? (
          <>
            <ProgressRibbon stepIndex={stepIndex} stepCount={stepCount || selected.steps.length} />
            <StepView routine={selected} onComplete={handleComplete} onExit={handleExit} />
          </>
        ) : (
          <CompletionScreen
            routine={selected}
            attempts={completion.attempts}
            avgAccuracy={completion.avgAccuracy}
            perStep={completion.perStep}
            onPlayAgain={handlePlayAgain}
            onExit={handleExit}
          />
        )}
        {milestone && <MilestoneModal unit={milestone} onClose={() => setMilestone(null)} />}
      </div>
    );
  }

  const mainDone = PATH_ORDER.filter((id) => done.has(id)).length;
  const totalStars = Object.values(mastery).reduce((sum, m) => sum + starsFor(m), 0);
  const unitIndex = current?.unitIndex ?? UNITS.length - 1;
  const unit = UNITS[unitIndex];
  const unitDone = unit.lessons.filter((id) => done.has(id)).length;

  return (
    <div className="container-page flex flex-col gap-6 py-10">
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden />
            your path
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">
            {current ? (
              <>
                next up: <span className="hf-ink-highlight">{current.routine?.name}</span>
              </>
            ) : (
              "you finished the whole path!"
            )}
          </h1>
          <p className="mt-2 max-w-xl text-ink-soft">
            {`${UNITS.length} units and ${PATH_ORDER.length} lessons, with side roads, a checkpoint at the end of every unit and something for hiffy at each milestone. travel ahead to see what's coming.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Stat label="lessons done" value={`${mainDone}/${PATH_ORDER.length}`} />
          <Stat label={`unit ${unitIndex + 1}`} value={`${unitDone}/${unit.lessons.length}`} />
          <Link href="/stickers" className="transition hover:-translate-y-0.5" aria-label={`${totalStars} stars, open the sticker book`}>
            <Stat label="stars · sticker book" value={`★ ${totalStars}`} />
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="how to show lessons" className="inline-flex rounded-2xl bg-white/80 p-1 shadow-soft ring-1 ring-ink/5">
          {(
            [
              ["path", "the path"],
              ["all", "every lesson"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                view === id ? "bg-ink text-white shadow-soft" : "text-ink-soft hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <Button as={Link} href="/create-routine" size="sm" variant="ghost">
          + make your own lesson
        </Button>
      </div>

      {view === "path" ? (
        <div ref={pathScope} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex min-w-0 flex-col gap-4">
            <PathWorld
              keyScope={pathScope}
              nodes={nodes}
              selectedId={focus?.id ?? null}
              currentId={current?.id ?? null}
              mastery={mastery}
              wearing={wearing}
              onSelect={(n: PathNode) => setFocusId(n.id)}
              homeSignal={homeSignal}
            />
            <DailyGoalStrip />
          </div>
          <aside className="flex flex-col gap-4">
            {focus && (
              <PathPanel
                node={focus}
                nodes={nodes}
                current={current}
                mastery={mastery}
                lessonsPerDay={Math.max(1, Math.round(dailyTarget / 3))}
                onStart={(n) => n.routine && handleSelect(n.routine)}
                onWear={() => useJourney.getState().wear(focus.unit.reward.accessory)}
              />
            )}
            <DailyQuests />
            <Wardrobe unlocked={unlocked} />
          </aside>
        </div>
      ) : (
        <>
          <DailyGoalStrip />
          <RoutinePicker routines={data} completedIds={[...done]} onSelect={handleSelect} />
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="hf-panel min-w-[6.5rem] px-4 py-2.5">
      <p className="font-display text-xl font-bold tabular-nums">{value}</p>
      <p className="text-[11px] text-ink-faint">{label}</p>
    </div>
  );
}
