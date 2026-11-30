"use client";

import { useCallback, useRef, useState } from "react";
import type { GestureId } from "@/modules/mirror/gestures";

const STABILITY_MS = 500;
const REPEAT_COOLDOWN_MS = 400;

export function usePhraseBuilder() {
  const [phrase, setPhrase] = useState<GestureId[]>([]);
  const [stableGesture, setStableGesture] = useState<GestureId | null>(null);

  const candidateRef = useRef<GestureId | null>(null);
  const candidateStartRef = useRef(0);
  const lastAppendedRef = useRef<GestureId | null>(null);
  const lastAppendedAtRef = useRef(0);
  const releasedRef = useRef(true);

  const feed = useCallback((gestureId: GestureId | null, now: number) => {
    if (gestureId === null) {
      candidateRef.current = null;
      candidateStartRef.current = 0;
      releasedRef.current = true;
      setStableGesture(null);
      return;
    }

    if (gestureId !== candidateRef.current) {
      candidateRef.current = gestureId;
      candidateStartRef.current = now;
      if (gestureId !== lastAppendedRef.current) releasedRef.current = true;
      setStableGesture(null);
      return;
    }

    const held = now - candidateStartRef.current;
    if (held < STABILITY_MS) return;

    setStableGesture(gestureId);
    const isRepeat = gestureId === lastAppendedRef.current;
    if (isRepeat) {
      if (!releasedRef.current) return;
      if (now - lastAppendedAtRef.current < REPEAT_COOLDOWN_MS) return;
    }

    lastAppendedRef.current = gestureId;
    lastAppendedAtRef.current = now;
    releasedRef.current = false;
    setPhrase((prev) => [...prev, gestureId]);
  }, []);

  const clear = useCallback(() => {
    setPhrase([]);
    setStableGesture(null);
    candidateRef.current = null;
    candidateStartRef.current = 0;
    lastAppendedRef.current = null;
    lastAppendedAtRef.current = 0;
    releasedRef.current = true;
  }, []);

  const removeLast = useCallback(() => {
    setPhrase((prev) => {
      const next = prev.slice(0, -1);
      lastAppendedRef.current = next[next.length - 1] ?? null;
      releasedRef.current = true;
      return next;
    });
  }, []);

  return { phrase, stableGesture, feed, clear, removeLast };
}
