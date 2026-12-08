"use client";

import { signGloss, signHint, signTitle } from "@/modules/mirror/signs";
import { HandDiagram } from "./HandDiagram";
import type { StudyCardData } from "./deck";

type Props = {
  card: StudyCardData;
  flipped: boolean;
  onFlip: () => void;
};

export function displayTerm(card: StudyCardData): string {
  if (card.kind === "letter") return signTitle(card.id).replace(/^letter /, "the letter ");
  return signTitle(card.id);
}

export function StudyCard({ card, flipped, onFlip }: Props) {
  return (
    <button
      type="button"
      onClick={onFlip}
      className="group relative h-[22rem] w-full max-w-md [perspective:1200px]"
      aria-label={flipped ? "show the hand shape" : "reveal the answer"}
    >
      <div
        className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-between rounded-[1.75rem] border border-white bg-gradient-to-b from-white to-[#fbf9ff] p-6 shadow-depth [backface-visibility:hidden]">
          <span className="text-[11px] font-semibold text-ink-faint">
            what sign is this?
          </span>
          <HandDiagram
            gestureId={card.id}
            className="h-48 w-48"
            label={`hand shape for ${displayTerm(card)}`}
          />
          <span className="text-xs text-ink-faint transition group-hover:text-ink-soft">
            tap to reveal
          </span>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl border border-ink/10 bg-gradient-to-br from-brand-100 via-white to-accent-mint/30 p-6 shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="text-6xl leading-none" aria-hidden>
            {card.symbol}
          </span>
          <span className="font-display text-3xl font-bold">{displayTerm(card)}</span>
          {signGloss(card.id) && <span className="-mt-2 text-sm text-ink-faint">“{signGloss(card.id)}”</span>}
          <p className="max-w-xs text-center text-sm leading-relaxed text-ink-soft">
            {signHint(card.id)}
          </p>
        </div>
      </div>
    </button>
  );
}
