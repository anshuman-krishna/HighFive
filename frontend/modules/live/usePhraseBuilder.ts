"use client";

import { useCallback, useRef, useState } from "react";
import type { SignId } from "@/modules/mirror/signs";

const STABILITY_MS = 600;
const REPEAT_COOLDOWN_MS = 400;

export function usePhraseBuilder() {
  const [phrase, setPhrase] = useState<SignId[]>([]);
  const [stableGesture, setStableGesture] = useState<SignId | null>(null);
  /** how far the current sign is toward being added, 0 to 1 */
  const [hold, setHold] = useState(0);

  const candidateRef = useRef<SignId | null>(null);
  const candidateStartRef = useRef(0);
  const lastAppendedRef = useRef<SignId | null>(null);
  const lastAppendedAtRef = useRef(0);
  const releasedRef = useRef(true);

  const feed = useCallback((gestureId: SignId | null, now: number) => {
    if (gestureId === null) {
      candidateRef.current = null;
      candidateStartRef.current = 0;
      releasedRef.current = true;
      setStableGesture(null);
      setHold(0);
      return;
    }

    if (gestureId !== candidateRef.current) {
      candidateRef.current = gestureId;
      candidateStartRef.current = now;
      if (gestureId !== lastAppendedRef.current) releasedRef.current = true;
      setStableGesture(null);
      setHold(0);
      return;
    }

    const isRepeat = gestureId === lastAppendedRef.current;
    const waiting = isRepeat && !releasedRef.current;
    const held = now - candidateStartRef.current;
    setHold(waiting ? 1 : Math.min(1, held / STABILITY_MS));
    if (held < STABILITY_MS) return;

    setStableGesture(gestureId);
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
    setHold(0);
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

  const removeAt = useCallback((index: number) => {
    setPhrase((prev) => {
      const next = prev.filter((_, i) => i !== index);
      lastAppendedRef.current = next[next.length - 1] ?? null;
      releasedRef.current = true;
      return next;
    });
  }, []);

  /** add a word by tapping it, for when there's no camera or a sign won't land */
  const add = useCallback((id: SignId) => {
    setPhrase((prev) => [...prev, id]);
    lastAppendedRef.current = id;
    releasedRef.current = true;
  }, []);

  const replace = useCallback((ids: SignId[]) => {
    setPhrase(ids);
    lastAppendedRef.current = ids[ids.length - 1] ?? null;
    releasedRef.current = true;
  }, []);

  return { phrase, stableGesture, hold, feed, clear, removeLast, removeAt, add, replace };
}
