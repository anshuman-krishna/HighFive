"use client";

import { usePracticeClock } from "@/modules/goals/usePracticeClock";
import { Confetti } from "./Confetti";
import { EventToasts } from "./EventToasts";
import { RewardsBridge } from "./RewardsBridge";
import { Buddy } from "@/modules/buddy/Buddy";
import { useGamificationBootstrap } from "./useGamificationBootstrap";

export function GamificationLayer() {
  useGamificationBootstrap();
  usePracticeClock();
  return (
    <>
      <RewardsBridge />
      <Confetti />
      <EventToasts />
      <Buddy />
    </>
  );
}
