"use client";

import { Confetti } from "./Confetti";
import { EventToasts } from "./EventToasts";
import { Mascot } from "./Mascot";
import { useGamificationBootstrap } from "./useGamificationBootstrap";

export function GamificationLayer() {
  useGamificationBootstrap();
  return (
    <>
      <Confetti />
      <EventToasts />
      <Mascot />
    </>
  );
}
