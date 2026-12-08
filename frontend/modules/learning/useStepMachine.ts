"use client";

import { useEffect, useRef } from "react";
import { useJourney } from "@/lib/journey";
import { localProgressResult } from "@/lib/local-progress";
import { READ_ONLY } from "@/lib/site-status";
import { useAppStore, useStepMachineState } from "@/lib/store";
import type { CompareResult } from "@/modules/mirror/comparator";
import { postProgress } from "@/services/api";
import {
  SAMPLE_DEBOUNCE_MS,
  SUCCESS_ACCURACY_FLOOR,
  SUCCESS_CONSECUTIVE,
  difficultyFor,
  qualityFor,
} from "./adaptive";

type Params = {
  enabled: boolean;
  routineId: string | null;
  currentGestureId: string | null;
  result: CompareResult | null;
  isFinalStep: boolean;
};

export function useStepMachine({
  enabled,
  routineId,
  currentGestureId,
  result,
  isFinalStep,
}: Params) {
  const status = useStepMachineState((s) => s.status);
  const stepIndex = useStepMachineState((s) => s.stepIndex);
  const attempts = useStepMachineState((s) => s.attempts);
  const fails = useStepMachineState((s) => s.fails);
  const bestAccuracy = useStepMachineState((s) => s.bestAccuracy);

  const recordSample = useAppStore((s) => s.recordSample);
  const pushAccuracy = useAppStore((s) => s.pushAccuracy);
  const profileId = useAppStore((s) => s.currentProfileId);
  const applyProgressResult = useAppStore((s) => s.applyProgressResult);

  const consecutiveRef = useRef(0);
  const lastSampleAtRef = useRef(0);
  const lastPostedStepRef = useRef<number | null>(null);
  const lastIncorrectRef = useRef<number[]>([]);

  useEffect(() => {
    consecutiveRef.current = 0;
    lastSampleAtRef.current = 0;
    lastIncorrectRef.current = [];
  }, [stepIndex, routineId]);

  useEffect(() => {
    if (!enabled || status !== "attempting") return;
    if (!result) {
      consecutiveRef.current = 0;
      return;
    }

    const now = performance.now();
    if (now - lastSampleAtRef.current < SAMPLE_DEBOUNCE_MS) return;
    lastSampleAtRef.current = now;

    const passed = result.accuracy >= SUCCESS_ACCURACY_FLOOR;
    consecutiveRef.current = passed ? consecutiveRef.current + 1 : 0;
    const cleared = consecutiveRef.current >= SUCCESS_CONSECUTIVE;
    lastIncorrectRef.current = result.incorrectPoints;

    recordSample(result.accuracy, cleared);
    pushAccuracy(result.accuracy);
  }, [enabled, status, result, recordSample, pushAccuracy]);

  useEffect(() => {
    if (status !== "success") return;
    if (!routineId || !currentGestureId || !profileId) return;
    if (lastPostedStepRef.current === stepIndex) return;
    lastPostedStepRef.current = stepIndex;

    const payload = {
      profileId,
      routineId,
      gestureId: currentGestureId,
      accuracy: bestAccuracy,
      band: "correct" as const,
      attempts: Math.max(attempts, 1),
      succeeded: true,
      completedRoutine: isFinalStep,
      incorrectPoints: lastIncorrectRef.current,
    };
    useJourney.getState().recordWin(currentGestureId, bestAccuracy);
    if (READ_ONLY) {
      applyProgressResult(localProgressResult(useAppStore.getState().summary, payload));
      return;
    }
    void postProgress(payload)
      .then((res) => {
        if (res) applyProgressResult(res);
      })
      .catch(() => {});
  }, [
    status,
    routineId,
    stepIndex,
    currentGestureId,
    bestAccuracy,
    attempts,
    isFinalStep,
    profileId,
    applyProgressResult,
  ]);

  useEffect(() => {
    lastPostedStepRef.current = null;
  }, [routineId]);

  return {
    difficulty: difficultyFor(fails),
    bestAccuracy,
    quality: qualityFor(bestAccuracy),
  };
}
