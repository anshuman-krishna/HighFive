"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useJourney } from "@/lib/journey";
import { useAppStore } from "@/lib/store";
import { SUCCESS_ACCURACY_FLOOR } from "@/modules/learning/adaptive";
import type { CompareResult } from "@/modules/mirror/comparator";
import { GESTURE_LIST } from "@/modules/mirror/gestures";

export type SimonPhase = "idle" | "watch" | "sign" | "cleared" | "missed" | "over";
export type SimonTarget = (typeof GESTURE_LIST)[number];

const WATCH_MS = 3000;
const START_WINDOW_MS = 10_000;
const MIN_WINDOW_MS = 5_000;
const WINDOW_STEP_MS = 500;
const HOLD_SAMPLES = 4;
const MAX_LIVES = 3;
const INTERLUDE_MS = 1600;
const TICK_MS = 100;

const ROUND_POINTS = 100;
const TIME_BONUS_PER_SECOND = 10;

const BEST_KEY = "highfive:simon:best:v1";

function readBest(): number {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeBest(score: number) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
  }
}

function pickTarget(excludeId?: string): SimonTarget {
  const pool = excludeId ? GESTURE_LIST.filter((g) => g.id !== excludeId) : GESTURE_LIST;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function useSimonSays() {
  const [phase, setPhase] = useState<SimonPhase>("idle");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [best, setBest] = useState(0);
  const [target, setTarget] = useState<SimonTarget | null>(null);
  const [windowMs, setWindowMs] = useState(START_WINDOW_MS);
  const [remainingMs, setRemainingMs] = useState(0);
  const [lastGain, setLastGain] = useState(0);

  const phaseRef = useRef<SimonPhase>("idle");
  const livesRef = useRef(MAX_LIVES);
  const scoreRef = useRef(0);
  const roundRef = useRef(0);
  const targetRef = useRef<SimonTarget | null>(null);
  const windowRef = useRef(START_WINDOW_MS);
  const deadlineRef = useRef(0);
  const holdRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setBest(readBest());
  }, []);

  const stopTimers = useCallback(() => {
    if (timeoutRef.current != null) clearTimeout(timeoutRef.current);
    if (intervalRef.current != null) clearInterval(intervalRef.current);
    timeoutRef.current = null;
    intervalRef.current = null;
  }, []);

  useEffect(() => stopTimers, [stopTimers]);

  function moveTo(next: SimonPhase) {
    phaseRef.current = next;
    setPhase(next);
  }

  function beginRound() {
    roundRef.current += 1;
    setRound(roundRef.current);
    const next = pickTarget(targetRef.current?.id);
    targetRef.current = next;
    setTarget(next);
    holdRef.current = 0;
    setLastGain(0);
    moveTo("watch");
    timeoutRef.current = setTimeout(beginSign, WATCH_MS);
  }

  function beginSign() {
    deadlineRef.current = Date.now() + windowRef.current;
    setWindowMs(windowRef.current);
    setRemainingMs(windowRef.current);
    moveTo("sign");
    intervalRef.current = setInterval(() => {
      const left = deadlineRef.current - Date.now();
      if (left > 0) {
        setRemainingMs(left);
        return;
      }
      if (intervalRef.current != null) clearInterval(intervalRef.current);
      intervalRef.current = null;
      setRemainingMs(0);
      missRound();
    }, TICK_MS);
  }

  function missRound() {
    livesRef.current -= 1;
    setLives(livesRef.current);
    if (livesRef.current <= 0) {
      endGame();
      return;
    }
    moveTo("missed");
    useAppStore.getState().setMascotMood("encouraging");
    timeoutRef.current = setTimeout(beginRound, INTERLUDE_MS);
  }

  function clearRound(accuracy = SUCCESS_ACCURACY_FLOOR) {
    if (targetRef.current) useJourney.getState().recordWin(targetRef.current.id, accuracy);
    useJourney.getState().bump("simon3");
    if (intervalRef.current != null) clearInterval(intervalRef.current);
    intervalRef.current = null;
    const left = Math.max(deadlineRef.current - Date.now(), 0);
    const gain = ROUND_POINTS + Math.floor(left / 1000) * TIME_BONUS_PER_SECOND;
    scoreRef.current += gain;
    setScore(scoreRef.current);
    setLastGain(gain);
    windowRef.current = Math.max(MIN_WINDOW_MS, windowRef.current - WINDOW_STEP_MS);
    moveTo("cleared");
    useAppStore.getState().setMascotMood(scoreRef.current >= ROUND_POINTS * 5 ? "excited" : "happy");
    timeoutRef.current = setTimeout(beginRound, INTERLUDE_MS);
  }

  function endGame() {
    moveTo("over");
    useAppStore.getState().setMascotMood(scoreRef.current > 0 ? "celebrating" : "encouraging");
    setBest((prev) => {
      if (scoreRef.current <= prev) return prev;
      writeBest(scoreRef.current);
      return scoreRef.current;
    });
  }

  const start = useCallback(() => {
    stopTimers();
    scoreRef.current = 0;
    setScore(0);
    livesRef.current = MAX_LIVES;
    setLives(MAX_LIVES);
    roundRef.current = 0;
    windowRef.current = START_WINDOW_MS;
    targetRef.current = null;
    setLastGain(0);
    beginRound();
  }, [stopTimers]);

  const feed = useCallback((result: CompareResult | null) => {
    if (phaseRef.current !== "sign") return;
    if (!result) {
      holdRef.current = 0;
      return;
    }
    const passed = result.accuracy >= SUCCESS_ACCURACY_FLOOR;
    holdRef.current = passed ? holdRef.current + 1 : 0;
    if (holdRef.current >= HOLD_SAMPLES) clearRound(result.accuracy);
  }, []);

  return {
    phase,
    round,
    score,
    lives,
    maxLives: MAX_LIVES,
    best,
    target,
    windowMs,
    remainingMs,
    lastGain,
    start,
    feed,
  };
}
