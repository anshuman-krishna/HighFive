"use client";

import { create } from "zustand";
import { HttpFailure } from "@/services/http";

/**
 * while the database is rebuilt the site runs read-only: everything you can
 * learn still works, but nothing new is written to the server. set
 * NEXT_PUBLIC_READ_ONLY=0 once writes are back.
 */
export const READ_ONLY = process.env.NEXT_PUBLIC_READ_ONLY !== "0";

export type PausedAction =
  | "create-account"
  | "add-profile"
  | "save-routine"
  | "save-plan"
  | "change-goal";

type NoticeState = {
  expanded: boolean;
  paused: PausedAction | null;
  setExpanded: (open: boolean) => void;
  showPaused: (action: PausedAction) => void;
  closePaused: () => void;
};

export const useSiteNotice = create<NoticeState>()((set) => ({
  expanded: false,
  paused: null,
  setExpanded: (expanded) => set({ expanded }),
  showPaused: (paused) => set({ paused, expanded: false }),
  closePaused: () => set({ paused: null }),
}));

/** call before a write the user asked for; false means it was stopped and explained */
export function allowWrite(action: PausedAction): boolean {
  if (!READ_ONLY) return true;
  useSiteNotice.getState().showPaused(action);
  return false;
}

/** the api answers 503 + code read_only when it is frozen server-side */
export function explainIfPaused(err: unknown, action: PausedAction): boolean {
  if (err instanceof HttpFailure && err.detail.status === 503) {
    useSiteNotice.getState().showPaused(action);
    return true;
  }
  return false;
}
