"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { HandMode } from "@/modules/mirror/hands";

type HandModeState = {
  mode: HandMode;
  setMode: (mode: HandMode) => void;
};

export const useHandMode = create<HandModeState>()(
  persist(
    (set) => ({
      mode: "both",
      setMode: (mode) => set({ mode }),
    }),
    { name: "highfive-hand-mode", storage: createJSONStorage(() => localStorage) },
  ),
);
