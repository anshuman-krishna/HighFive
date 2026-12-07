"use client";

import { useMemo } from "react";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { noteCoach } from "@/modules/learning/feedback";
import type { CompareResult } from "./comparator";
import type { HandMode } from "./hands";
import { fingertipLabelFor } from "./landmarks";
import type { ReadingNote } from "./scoring";

type Props = {
  result: CompareResult | null;
  hasHand: boolean;
  gestureHint: string;
  note?: ReadingNote;
  mode?: HandMode;
};

export function CoachHint({ result, hasHand, gestureHint, note = null, mode = "both" }: Props) {
  const copy = useMemo(() => {
    const special = noteCoach(note, mode, gestureHint);
    if (special) return { eyebrow: "coach", ...special };
    return buildCopy(result, hasHand, gestureHint);
  }, [result, hasHand, gestureHint, note, mode]);

  return (
    <div className="hf-panel flex items-start gap-4 p-5" aria-live="polite">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-peri-100 to-white shadow-soft">
        <BuddyFigure size={44} face={result?.band === "correct" ? "happy" : "open"} />
      </span>
      <div>
        <p className="text-xs font-semibold text-brand-700">hiffy says</p>
        <p className="mt-0.5 font-display text-lg font-semibold leading-snug">{copy.headline}</p>
        {copy.detail && <p className="mt-1.5 text-sm text-ink-soft">{copy.detail}</p>}
      </div>
    </div>
  );
}

function buildCopy(
  result: CompareResult | null,
  hasHand: boolean,
  gestureHint: string,
): { eyebrow: string; headline: string; detail?: string } {
  if (!hasHand) {
    return {
      eyebrow: "coach",
      headline: "hold your hand in the frame.",
      detail: gestureHint,
    };
  }
  if (!result) {
    return { eyebrow: "coach", headline: "hold steady, getting a read.", detail: gestureHint };
  }
  if (result.band === "correct") {
    return { eyebrow: "coach", headline: "great shape, hold it for a beat." };
  }
  if (result.band === "partial") {
    const tips = fingertipLabelFor(result.incorrectPoints);
    const where = tips.length ? ` around the ${tips.join(", ")}` : "";
    return {
      eyebrow: "coach",
      headline: `almost there, adjust${where}.`,
      detail: gestureHint,
    };
  }
  return { eyebrow: "coach", headline: "let's reset and match the loop.", detail: gestureHint };
}
