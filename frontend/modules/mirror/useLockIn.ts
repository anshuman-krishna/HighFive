"use client";

import { useEffect, useRef, useState } from "react";
import { starsFor, useJourney } from "@/lib/journey";
import { useRewards } from "@/lib/rewards";
import { play } from "@/lib/sfx";
import { useAppStore } from "@/lib/store";

const FILL_MS = 1100;
const DRAIN_MS = 700;
const COOLDOWN_MS = 1600;
const COMBO_TIMEOUT_MS = 25_000;

export type LockFlash = { at: number; stars: number; gained: boolean; combo: number };

/**
 * hold the right shape and a ring fills; when it's full the sign is "locked
 * in": a win is recorded, stars may go up and the combo grows.
 */
export function useLockIn({
  signId,
  band,
  accuracy,
  active,
  frame,
  onLocked,
}: {
  /** changes on every tracker update, so the ring keeps filling while you hold still */
  frame: unknown;
  signId: string;
  band: string | null;
  accuracy: number;
  active: boolean;
  onLocked?: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState<LockFlash | null>(null);
  const last = useRef<number | null>(null);
  const peak = useRef(0);
  const cooldown = useRef(0);
  const lastLock = useRef(0);
  const progressRef = useRef(0);
  const onLockedRef = useRef(onLocked);
  onLockedRef.current = onLocked;

  useEffect(() => {
    progressRef.current = 0;
    peak.current = 0;
    setProgress(0);
  }, [signId]);

  useEffect(() => {
    if (!active) {
      last.current = null;
      return;
    }
    const now = performance.now();
    const dt = Math.min(last.current == null ? 0 : now - last.current, 300);
    last.current = now;
    if (combo > 0 && now - lastLock.current > COMBO_TIMEOUT_MS) setCombo(0);
    if (now < cooldown.current) return;

    const good = band === "correct";
    if (good) peak.current = Math.max(peak.current, accuracy);
    let p = progressRef.current + (good ? dt / FILL_MS : -dt / DRAIN_MS);
    p = Math.min(1, Math.max(0, p));

    if (p >= 1) {
      const journey = useJourney.getState();
      const pid = useAppStore.getState().currentProfileId ?? "guest";
      const before = starsFor(journey.mastery[pid]?.[signId]);
      journey.recordWin(signId, peak.current || accuracy);
      const after = starsFor(useJourney.getState().mastery[pid]?.[signId]);
      const nextCombo = now - lastLock.current < COMBO_TIMEOUT_MS ? combo + 1 : 1;
      lastLock.current = now;
      cooldown.current = now + COOLDOWN_MS;
      setCombo(nextCombo);
      useRewards.getState().noteCombo(nextCombo);
      if (after > before) useRewards.getState().earn(2, "new star");
      play(after > before ? "star" : "lock");
      setFlash({ at: Date.now(), stars: after, gained: after > before, combo: nextCombo });
      useAppStore.getState().setMascotMood(nextCombo % 5 === 0 ? "excited" : "happy");
      peak.current = 0;
      p = 0;
      onLockedRef.current?.();
    }
    progressRef.current = p;
    setProgress(p);
  }, [frame, band, accuracy, active, signId, combo]);

  // clear the celebration after a moment
  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 1500);
    return () => window.clearTimeout(t);
  }, [flash]);

  return { progress, combo, flash };
}
