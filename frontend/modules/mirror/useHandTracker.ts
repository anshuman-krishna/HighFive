"use client";

import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { useCallback, useEffect, useRef, useState } from "react";
import { ResultSmoother, type CompareResult } from "./comparator";
import { readHands, type HandMode, type TrackedHand } from "./hands";
import { createHandLandmarker } from "./landmarkerConfig";
import type { Landmark } from "./landmarks";
import { readSign, type HandReading, type ReadingNote } from "./scoring";

type Status = "idle" | "loading" | "ready" | "error";

type Options = {
  videoRef: React.RefObject<HTMLVideoElement>;
  gestureId: string;
  handMode: HandMode;
  evaluationIntervalMs?: number;
  enabled: boolean;
};

export type TrackerFrame = {
  /** the hand the score is about, for overlays that follow one hand */
  landmarks: Landmark[] | null;
  hands: HandReading[];
  ignored: TrackedHand[];
  result: CompareResult | null;
  note: ReadingNote;
};

const EMPTY_FRAME: TrackerFrame = {
  landmarks: null,
  hands: [],
  ignored: [],
  result: null,
  note: "no-hand",
};

export function useHandTracker({
  videoRef,
  gestureId,
  handMode,
  evaluationIntervalMs = 200,
  enabled,
}: Options) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [frame, setFrame] = useState<TrackerFrame>(EMPTY_FRAME);

  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastEvalRef = useRef(0);
  const smootherRef = useRef(new ResultSmoother(4));

  useEffect(() => {
    smootherRef.current.reset();
  }, [gestureId, handMode]);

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
        setError(err instanceof Error ? err.message : "failed to load hand tracker.");
      });

    return () => {
      cancelled = true;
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
      if (now - lastEvalRef.current < evaluationIntervalMs) return;
      lastEvalRef.current = now;

      let hands: TrackedHand[];
      try {
        hands = readHands(landmarker.detectForVideo(video, now));
      } catch {
        return;
      }

      const reading = readSign(hands, gestureId, handMode);
      if (!reading.result) {
        smootherRef.current.reset();
        setFrame({ ...EMPTY_FRAME, ignored: reading.ignored, note: reading.note });
        return;
      }
      const result = smootherRef.current.push(reading.result);
      setFrame({
        landmarks: reading.primary,
        hands: reading.hands,
        ignored: reading.ignored,
        result,
        note: reading.note,
      });
    },
    [videoRef, gestureId, handMode, evaluationIntervalMs],
  );

  useEffect(() => {
    if (!enabled || status !== "ready") {
      if (!enabled) setFrame(EMPTY_FRAME);
      return;
    }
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
