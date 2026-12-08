"use client";

import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { useCallback, useEffect, useRef, useState } from "react";
import { currentLanguage } from "@/lib/sign-language";
import {
  compareNormalized,
  normalizeLandmarks,
  type CompareResult,
} from "@/modules/mirror/comparator";
import type { WordGestureId } from "@/modules/mirror/gestures";
import { handsForMode, readHands, type HandMode, type TrackedHand } from "@/modules/mirror/hands";
import { createHandLandmarker } from "@/modules/mirror/landmarkerConfig";
import type { Landmark } from "@/modules/mirror/landmarks";
import { readSign, type HandReading } from "@/modules/mirror/scoring";
import { referenceFor, TWO_HAND_LIST, type SignId } from "@/modules/mirror/signs";

const LIVE_THRESHOLD = 0.5;
const SWAP_AFTER_FRAMES = 2;
const ACCURACY_WINDOW = 4;
// a two-hand match has to beat the best one-hand match by this much, so a
// second hand drifting into frame doesn't hijack an ordinary sign
const TWO_HAND_MARGIN = 0.03;

// the words live mode listens for. a focused set keeps lookalike shapes
// from tripping each other up; it covers what most sentences need.
export const LIVE_VOCAB: WordGestureId[] = [
  "hello", "thank_you", "please", "sorry", "yes", "no", "good", "bad", "name", "welcome", "nice_to_meet",
  "me", "you", "we", "who", "what", "when", "where", "why", "how",
  "want", "need", "like", "love", "help", "know", "think", "understand", "learn", "sign", "see",
  "water", "food", "eat", "drink", "more", "finished", "stop", "wait", "bathroom", "sleep", "play", "go", "come",
  "happy", "sad", "tired", "scared", "angry", "excited", "sick",
  "mom", "dad", "friend", "family", "teacher", "baby",
  "home", "school", "work", "store",
  "now", "today", "tomorrow", "yesterday", "morning", "night", "again", "later",
  "dog", "cat", "book", "music", "phone",
];

let entriesFor: { lang: string; entries: [SignId, readonly Landmark[]][] } | null = null;
function wordEntries(): [SignId, readonly Landmark[]][] {
  const lang = currentLanguage();
  if (entriesFor?.lang !== lang) {
    entriesFor = { lang, entries: LIVE_VOCAB.map((id) => [id, referenceFor(id)]) };
  }
  return entriesFor.entries;
}

export type LiveMatch = {
  gestureId: SignId;
  accuracy: number;
  result: CompareResult;
};

export type LiveFrame = {
  hands: HandReading[];
  ignored: TrackedHand[];
  match: LiveMatch | null;
  wrongHand: boolean;
};

type Status = "idle" | "loading" | "ready" | "error";

const EMPTY: LiveFrame = { hands: [], ignored: [], match: null, wrongHand: false };

function bestOneHand(hand: TrackedHand): LiveMatch | null {
  const normalized = normalizeLandmarks(hand.landmarks);
  let best: LiveMatch | null = null;
  for (const [gid, ref] of wordEntries()) {
    const result = compareNormalized(normalized, ref);
    if (result.accuracy >= LIVE_THRESHOLD && (!best || result.accuracy > best.accuracy)) {
      best = { gestureId: gid, accuracy: result.accuracy, result };
    }
  }
  return best;
}

export function useLiveDetector({
  videoRef,
  enabled,
  handMode,
  intervalMs = 200,
}: {
  videoRef: React.RefObject<HTMLVideoElement>;
  enabled: boolean;
  handMode: HandMode;
  intervalMs?: number;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [frame, setFrame] = useState<LiveFrame>(EMPTY);

  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastEvalRef = useRef(0);
  const matchRef = useRef<{
    current: SignId | null;
    candidate: SignId | null;
    candidateCount: number;
    buf: number[];
    lastResult: CompareResult | null;
  }>({ current: null, candidate: null, candidateCount: 0, buf: [], lastResult: null });

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    createHandLandmarker()
      .then((landmarker) => {
        if (cancelled) {
          landmarker.close();
          return;
        }
        landmarkerRef.current = landmarker;
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus("error");
        setError(err instanceof Error ? err.message : "failed to load model.");
      });
    return () => {
      cancelled = true;
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  const resetMatch = () => {
    const sm = matchRef.current;
    sm.current = null;
    sm.candidate = null;
    sm.candidateCount = 0;
    sm.buf = [];
    sm.lastResult = null;
  };

  const tick = useCallback(
    (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      const landmarker = landmarkerRef.current;
      const video = videoRef.current;
      if (!landmarker || !video || video.readyState < 2) return;
      if (video.videoWidth === 0 || video.videoHeight === 0) return;
      if (now - lastEvalRef.current < intervalMs) return;
      lastEvalRef.current = now;

      let all: TrackedHand[];
      try {
        all = readHands(landmarker.detectForVideo(video, now));
      } catch {
        return;
      }
      const considered = handsForMode(all, handMode);
      const ignored = all.filter((h) => !considered.includes(h));
      if (considered.length === 0) {
        resetMatch();
        setFrame({ ...EMPTY, ignored, wrongHand: all.length > 0 });
        return;
      }

      let raw: LiveMatch | null = null;
      let rawHands: HandReading[] = [];
      for (const hand of considered) {
        const m = bestOneHand(hand);
        if (m && (!raw || m.accuracy > raw.accuracy)) {
          raw = m;
          rawHands = [{ side: hand.side, landmarks: hand.landmarks, result: m.result, role: "solo" }];
        }
      }
      if (handMode === "both" && considered.length >= 2) {
        for (const sign of TWO_HAND_LIST) {
          const reading = readSign(considered, sign.id, "both");
          const acc = reading.result?.accuracy ?? 0;
          if (acc >= LIVE_THRESHOLD && acc > (raw?.accuracy ?? 0) + TWO_HAND_MARGIN && reading.result) {
            raw = { gestureId: sign.id, accuracy: acc, result: reading.result };
            rawHands = reading.hands;
          }
        }
      }
      if (rawHands.length === 0) {
        rawHands = considered.map((h) => ({
          side: h.side,
          landmarks: h.landmarks,
          result: { accuracy: 0, band: "incorrect" as const, incorrectPoints: [] },
          role: "solo" as const,
        }));
      }

      const sm = matchRef.current;
      let stable: LiveMatch | null = null;
      if (raw === null) {
        sm.candidate = null;
        sm.candidateCount = 0;
      } else if (raw.gestureId === sm.current) {
        sm.buf.push(raw.accuracy);
        if (sm.buf.length > ACCURACY_WINDOW) sm.buf.shift();
        sm.candidate = null;
        sm.candidateCount = 0;
        sm.lastResult = raw.result;
        const avg = sm.buf.reduce((s, v) => s + v, 0) / sm.buf.length;
        stable = { gestureId: sm.current, accuracy: avg, result: { ...raw.result, accuracy: avg } };
      } else {
        if (raw.gestureId === sm.candidate) sm.candidateCount += 1;
        else {
          sm.candidate = raw.gestureId;
          sm.candidateCount = 1;
        }
        if (sm.current === null || sm.candidateCount >= SWAP_AFTER_FRAMES) {
          sm.current = raw.gestureId;
          sm.candidate = null;
          sm.candidateCount = 0;
          sm.buf = [raw.accuracy];
          sm.lastResult = raw.result;
          stable = raw;
        } else if (sm.current && sm.lastResult) {
          const avg = sm.buf.length > 0 ? sm.buf.reduce((s, v) => s + v, 0) / sm.buf.length : 0;
          stable = { gestureId: sm.current, accuracy: avg, result: { ...sm.lastResult, accuracy: avg } };
        }
      }

      setFrame({ hands: rawHands, ignored, match: stable, wrongHand: false });
    },
    [videoRef, intervalMs, handMode],
  );

  useEffect(() => {
    if (!enabled || status !== "ready") return;
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled, status, tick]);

  return { status, error, frame };
}
