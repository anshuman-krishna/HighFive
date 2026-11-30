"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import {
  compareNormalized,
  normalizeLandmarks,
  type CompareResult,
} from "@/modules/mirror/comparator";
import { WORD_GESTURES, type GestureId } from "@/modules/mirror/gestures";
import {
  HAND_LANDMARKER_OPTIONS,
  MODEL_URL,
  preferredDelegate,
  WASM_BASE,
} from "@/modules/mirror/landmarkerConfig";
import type { Landmark } from "@/modules/mirror/landmarks";

const LIVE_THRESHOLD = 0.50;
const SWAP_AFTER_FRAMES = 2;
const ACCURACY_WINDOW = 4;

const GESTURE_ENTRIES = Object.entries(WORD_GESTURES) as [GestureId, readonly Landmark[]][];

export type LiveMatch = {
  gestureId: GestureId;
  accuracy: number;
  result: CompareResult;
};

export type LiveFrame = {
  landmarks: Landmark[] | null;
  match: LiveMatch | null;
};

type Status = "idle" | "loading" | "ready" | "error";

export function useLiveDetector({
  videoRef,
  enabled,
  intervalMs = 200,
}: {
  videoRef: React.RefObject<HTMLVideoElement>;
  enabled: boolean;
  intervalMs?: number;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [frame, setFrame] = useState<LiveFrame>({ landmarks: null, match: null });

  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastEvalRef = useRef(0);
  const cancelledRef = useRef(false);
  const matchRef = useRef<{
    current: GestureId | null;
    candidate: GestureId | null;
    candidateCount: number;
    buf: number[];
    lastResult: CompareResult | null;
  }>({ current: null, candidate: null, candidateCount: 0, buf: [], lastResult: null });

  useEffect(() => {
    cancelledRef.current = false;
    setStatus("loading");
    (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: preferredDelegate() },
          ...HAND_LANDMARKER_OPTIONS,
        });
        if (cancelledRef.current) {
          landmarker.close();
          return;
        }
        landmarkerRef.current = landmarker;
        setStatus("ready");
      } catch (err) {
        setStatus("error");
        setError(err instanceof Error ? err.message : "failed to load model.");
      }
    })();
    return () => {
      cancelledRef.current = true;
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      landmarkerRef.current?.close();
      landmarkerRef.current = null;
    };
  }, []);

  const tick = useCallback(
    (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      const landmarker = landmarkerRef.current;
      const video = videoRef.current;
      if (!landmarker || !video || video.readyState < 2) return;
      if (video.videoWidth === 0 || video.videoHeight === 0) return;
      if (now - lastEvalRef.current < intervalMs) return;
      lastEvalRef.current = now;

      let detection;
      try {
        detection = landmarker.detectForVideo(video, now);
      } catch {
        return;
      }
      const hand = detection.landmarks?.[0];
      if (!hand || hand.length === 0) {
        const sm = matchRef.current;
        sm.current = null;
        sm.candidate = null;
        sm.candidateCount = 0;
        sm.buf = [];
        sm.lastResult = null;
        setFrame({ landmarks: null, match: null });
        return;
      }

      const landmarks: Landmark[] = hand.map((p) => ({ x: p.x, y: p.y, z: p.z }));
      const normalized = normalizeLandmarks(landmarks);

      let raw: LiveMatch | null = null;
      for (const [gid, ref] of GESTURE_ENTRIES) {
        const result = compareNormalized(normalized, ref);
        if (result.accuracy >= LIVE_THRESHOLD) {
          if (!raw || result.accuracy > raw.accuracy) {
            raw = { gestureId: gid, accuracy: result.accuracy, result };
          }
        }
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
        stable = {
          gestureId: sm.current,
          accuracy: avg,
          result: { ...raw.result, accuracy: avg },
        };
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
          const avg =
            sm.buf.length > 0
              ? sm.buf.reduce((s, v) => s + v, 0) / sm.buf.length
              : 0;
          stable = {
            gestureId: sm.current,
            accuracy: avg,
            result: { ...sm.lastResult, accuracy: avg },
          };
        }
      }

      setFrame({ landmarks, match: stable });
    },
    [videoRef, intervalMs],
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
