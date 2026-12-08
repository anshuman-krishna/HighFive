"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { NightStage } from "@/components/depth/NightStage";
import { HandModePicker } from "@/components/HandModePicker";
import { useHandMode } from "@/lib/hand-mode";
import { CameraMessage } from "@/modules/camera/CameraMessage";
import { useCamera } from "@/modules/camera/useCamera";
import { AccuracyBadge } from "@/modules/mirror/AccuracyBadge";
import { SkeletonOverlay, toOverlayHands } from "@/modules/mirror/SkeletonOverlay";
import { isTwoHand, signHint, signTitle } from "@/modules/mirror/signs";
import { currentLanguage } from "@/lib/sign-language";
import { useHandTracker } from "@/modules/mirror/useHandTracker";
import { preferredSide } from "@/modules/mirror/view";
import { useAppStore, useStepMachineState } from "@/lib/store";
import type { Routine, RoutineStep } from "@/services/api";
import {
  GHOST_AT_FAILS,
  HINT_AT_FAILS,
  SLOW_MODE_AT_FAILS,
  difficultyFor,
  loopCadenceFor,
} from "./adaptive";
import { coachFor } from "./feedback";
import { DemoLoop } from "./DemoLoop";
import { GhostHand } from "./GhostHand";
import { useStepMachine } from "./useStepMachine";

export type StepScore = {
  gestureId: string;
  prompt: string;
  accuracy: number;
};

type Props = {
  routine: Routine;
  onComplete: (attempts: number, avgAccuracy: number, perStep: StepScore[]) => void;
  onExit: () => void;
};

export function StepView({ routine, onComplete, onExit }: Props) {
  const [countdown, setCountdown] = useState(3);
  const handMode = useHandMode((s) => s.mode);
  const [skipping, setSkipping] = useState(false);

  const stepIndex = useStepMachineState((s) => s.stepIndex);
  const status = useStepMachineState((s) => s.status);
  const attempts = useStepMachineState((s) => s.attempts);
  const fails = useStepMachineState((s) => s.fails);

  const startRoutine = useAppStore((s) => s.startRoutine);
  const enterAttempt = useAppStore((s) => s.enterAttempt);
  const retryStep = useAppStore((s) => s.retryStep);
  const advance = useAppStore((s) => s.advance);
  const exitRoutine = useAppStore((s) => s.exitRoutine);

  const camera = useCamera({ onLive: enterAttempt });
  const { videoRef } = camera;
  const cameraState = camera.state;
  const cameraError = camera.error;

  const totalAttemptsRef = useRef(0);
  const allAccuraciesRef = useRef<number[]>([]);
  const stepScoresRef = useRef<StepScore[]>([]);
  const scoredStepRef = useRef<number | null>(null);

  const rawStep: RoutineStep | null =
    stepIndex < routine.steps.length ? routine.steps[stepIndex] : null;
  // saved lessons carry english, asl-specific wording; in lsf the prompt and
  // the how-to come from the french catalogue instead
  const currentStep: RoutineStep | null = useMemo(
    () =>
      rawStep && currentLanguage() === "lsf"
        ? { ...rawStep, prompt: `signe « ${signTitle(rawStep.gesture_id)} »`, hint: signHint(rawStep.gesture_id) }
        : rawStep,
    [rawStep],
  );
  const gestureId = currentStep?.gesture_id ?? "hello";
  const twoHands = isTwoHand(gestureId);

  const difficulty = difficultyFor(fails);
  const cadenceMs = loopCadenceFor(difficulty);

  const tracker = useHandTracker({
    videoRef,
    gestureId,
    handMode,
    enabled: cameraState === "live" && status === "attempting",
  });

  const { quality, bestAccuracy } = useStepMachine({
    enabled: cameraState === "live",
    routineId: routine.id,
    currentGestureId: gestureId,
    result: tracker.frame.result,
    isFinalStep: stepIndex === routine.steps.length - 1,
  });

  useEffect(() => {
    startRoutine(routine.id, routine.steps.length);
    totalAttemptsRef.current = 0;
    allAccuraciesRef.current = [];
    stepScoresRef.current = [];
    scoredStepRef.current = null;
  }, [routine.id, routine.steps.length, startRoutine]);

  useEffect(() => {
    if (status !== "attempting") return;
    if (!tracker.frame.result) return;
    totalAttemptsRef.current += 1;
    allAccuraciesRef.current.push(tracker.frame.result.accuracy);
  }, [status, tracker.frame.result]);

  useEffect(() => {
    if (status !== "success") return;
    if (scoredStepRef.current === stepIndex) return;
    if (!currentStep) return;
    scoredStepRef.current = stepIndex;
    stepScoresRef.current.push({
      gestureId: currentStep.gesture_id,
      prompt: currentStep.prompt,
      accuracy: bestAccuracy,
    });
  }, [status, stepIndex, currentStep, bestAccuracy]);

  const goToNextOrComplete = useCallback(() => {
    if (stepIndex >= routine.steps.length - 1) {
      const attemptsTotal = totalAttemptsRef.current || 1;
      const accs = allAccuraciesRef.current;
      const avg =
        accs.length === 0 ? 0 : accs.reduce((sum, n) => sum + n, 0) / accs.length;
      onComplete(attemptsTotal, avg, stepScoresRef.current.slice());
    } else {
      advance();
      enterAttempt();
    }
  }, [stepIndex, routine.steps.length, advance, enterAttempt, onComplete]);

  useEffect(() => {
    if (status !== "success") {
      setCountdown(3);
      return;
    }
    setCountdown(3);
    const tick = window.setInterval(() => {
      setCountdown((c) => (c > 1 ? c - 1 : c));
    }, 1000);
    const handle = window.setTimeout(() => {
      window.clearInterval(tick);
      goToNextOrComplete();
    }, 3000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(handle);
    };
  }, [status, stepIndex, goToNextOrComplete]);

  const handleSkip = useCallback(() => {
    if (status !== "attempting" || skipping) return;
    setSkipping(true);
  }, [status, skipping]);

  useEffect(() => {
    if (!skipping) return;
    const handle = window.setTimeout(() => {
      setSkipping(false);
      goToNextOrComplete();
    }, 1800);
    return () => window.clearTimeout(handle);
  }, [skipping, goToNextOrComplete]);

  const stopCamera = camera.stop;
  const handleExit = useCallback(() => {
    stopCamera();
    exitRoutine();
    onExit();
  }, [stopCamera, exitRoutine, onExit]);

  const hasHand = tracker.frame.landmarks != null;
  const coach = useMemo(
    () => coachFor(tracker.frame.result, hasHand, currentStep?.hint ?? "", tracker.frame.note, handMode),
    [tracker.frame.result, hasHand, currentStep?.hint, tracker.frame.note, handMode],
  );

  if (!currentStep) return null;

  const showGhost = difficulty === "ghost";
  const detailedHint = fails >= HINT_AT_FAILS;

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-4">
        <div className="hf-panel p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              step {stepIndex + 1} of {routine.steps.length}
            </span>
            <span className="text-xs text-ink-faint">sign · {signTitle(gestureId)}</span>
            {twoHands && (
              <span className="rounded-full bg-accent-lilac/40 px-2 py-0.5 text-xs font-medium text-ink-soft">
                two hands
              </span>
            )}
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold">{currentStep.prompt}</h3>
          <p className="mt-1 text-ink-soft">{currentStep.hint}</p>
        </div>

        <DemoLoop gestureId={gestureId} title={signTitle(gestureId)} cadenceMs={cadenceMs} />

        {(fails >= HINT_AT_FAILS || status === "stuck") && (
          <AdaptiveStrip fails={fails} difficulty={difficulty} />
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-[#15122b] shadow-lifted ring-1 ring-ink/10">
          <div className="relative aspect-video w-full">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full -scale-x-100 object-cover transition-opacity ${
                cameraState === "live" ? "opacity-100" : "opacity-0"
              }`}
            />
            {cameraState === "live" && (
              <>
                <GhostHand
                  gestureId={gestureId}
                  userLandmarks={tracker.frame.landmarks}
                  side={tracker.frame.hands.find((h) => h.landmarks === tracker.frame.landmarks)?.side ?? preferredSide(handMode)}
                  visible={showGhost}
                />
                <SkeletonOverlay
                  hands={toOverlayHands(tracker.frame.hands)}
                  ignored={tracker.frame.ignored}
                />
              </>
            )}

            {cameraState !== "live" && (
              <div className="absolute inset-0 grid place-items-center text-white">
                <NightStage pieces="none" />
                <div className="relative">
                  <CameraMessage state={cameraState} error={cameraError} idleHint="tap start practice when you're ready." />
                </div>
              </div>
            )}

            {cameraState === "live" && (
              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <AccuracyBadge
                  result={tracker.frame.result}
                  tracking={tracker.status === "ready" && hasHand}
                />
                {status === "success" && (
                  <span className="rounded-full bg-accent-mint/95 px-3 py-1 text-sm font-medium text-ink shadow-soft">
                    {quality === "excellent"
                      ? "excellent ★"
                      : quality === "great"
                        ? "almost perfect ✓"
                        : "nice, got it ✓"}
                  </span>
                )}
              </div>
            )}
          </div>

          {status === "success" && (
            <SuccessBanner
              pct={Math.round(bestAccuracy * 100)}
              isFinalStep={stepIndex === routine.steps.length - 1}
              countdown={countdown}
            />
          )}
          {status === "success" && <SuccessGlow />}
          {skipping && <SkipBanner />}
        </div>

        <div className="hf-panel p-5">
          <p className="text-xs font-semibold text-brand-700">coach</p>
          <p className="mt-1 font-display text-lg">{coach.headline}</p>
          {(coach.detail || detailedHint) && (
            <p className="mt-2 text-ink-soft">
              {coach.detail ?? currentStep.hint}
            </p>
          )}
        </div>

        <div className="hf-panel p-4">
          <HandModePicker
            note={
              twoHands && handMode === "both"
                ? "this step uses both hands. either one can lead."
                : twoHands
                  ? `practising just the moving hand with your ${handMode} hand.`
                  : null
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {cameraState !== "live" ? (
            <Button
              onClick={camera.start}
              size="lg"
              disabled={cameraState === "requesting"}
            >
              {cameraState === "requesting" ? "opening camera…" : "start practice"}
            </Button>
          ) : (
            <>
              <Button onClick={retryStep} variant="ghost" size="lg" disabled={status !== "attempting"}>
                retry step
              </Button>
              <Button onClick={handleSkip} variant="ghost" size="lg" disabled={status !== "attempting" || skipping}>
                next step
              </Button>
              <Button onClick={handleExit} variant="ghost" size="lg">
                exit routine
              </Button>
            </>
          )}
          {cameraState === "live" && (
            <span className="text-sm text-ink-faint">
              {attempts} {attempts === 1 ? "try" : "tries"}
              {fails >= SLOW_MODE_AT_FAILS && " · slowed down"}
              {fails >= GHOST_AT_FAILS && " · guide hand on"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function AdaptiveStrip({
  fails,
  difficulty,
}: {
  fails: number;
  difficulty: "normal" | "hint" | "slow" | "ghost";
}) {
  const items: { label: string; active: boolean }[] = [
    { label: "extra tips", active: fails >= HINT_AT_FAILS },
    { label: "slower demo", active: fails >= SLOW_MODE_AT_FAILS },
    { label: "guide hand", active: fails >= GHOST_AT_FAILS },
  ];
  return (
    <div className="hf-panel p-4">
      <p className="text-xs font-semibold text-ink-soft">helping out</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item.label}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              item.active ? "bg-brand-500 text-ink" : "bg-white text-ink-soft"
            }`}
          >
            {item.label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-faint">
        {difficulty === "ghost"
          ? "follow the dotted hand on the camera, then match it."
          : "no rush. the more tries it takes, the more help appears."}
      </p>
    </div>
  );
}

function SuccessBanner({
  pct,
  isFinalStep,
  countdown,
}: {
  pct: number;
  isFinalStep: boolean;
  countdown: number;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/55 px-6 text-center backdrop-blur-sm">
      <div className="text-white">
        <p className="font-display text-4xl font-bold md:text-5xl">you got it! {pct}% match</p>
        {isFinalStep ? (
          <p className="mt-2 font-display text-lg text-white/90">
            lovely work, adding up your score in {countdown}
          </p>
        ) : (
          <p className="mt-2 font-display text-lg text-white/90">
            moving ahead, next step in <span className="font-bold tabular-nums">{countdown}</span>
          </p>
        )}
        <p className="mt-1 text-sm text-white/70">take a breath and picture the shape</p>
      </div>
    </div>
  );
}

function SkipBanner() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink/55 px-6 text-center backdrop-blur-sm">
      <div className="text-white">
        <p className="font-display text-3xl font-bold md:text-4xl">no worries</p>
        <p className="mt-2 font-display text-lg text-white/90">
          we&apos;ll come back to this one, moving on to the next
        </p>
      </div>
    </div>
  );
}

function SuccessGlow() {
  return (
    <div className="pointer-events-none absolute inset-0 animate-[ping_800ms_ease-out_1] rounded-3xl ring-4 ring-accent-mint/70" />
  );
}
