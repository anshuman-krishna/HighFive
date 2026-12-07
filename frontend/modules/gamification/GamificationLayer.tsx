"use client";

import { usePracticeClock } from "@/modules/goals/usePracticeClock";
import { Confetti } from "./Confetti";
import { EventToasts } from "./EventToasts";
import { Buddy } from "@/modules/buddy/Buddy";
import { useGamificationBootstrap } from "./useGamificationBootstrap";

export function GamificationLayer() {
  useGamificationBootstrap();
  usePracticeClock();
  return (
    <>
      <Confetti />
      <EventToasts />
      <Buddy />
    </>
  );
}
