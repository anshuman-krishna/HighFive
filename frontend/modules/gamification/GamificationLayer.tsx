"use client";

import { usePracticeClock } from "@/modules/goals/usePracticeClock";
import { Confetti } from "./Confetti";
import { EventToasts } from "./EventToasts";
import { Mascot } from "./Mascot";
import { useGamificationBootstrap } from "./useGamificationBootstrap";

export function GamificationLayer() {
  useGamificationBootstrap();
  usePracticeClock();
  return (
    <>
      <Confetti />
      <EventToasts />
      <Mascot />
    </>
  );
}
