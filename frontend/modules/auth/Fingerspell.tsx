"use client";

import { spellWord } from "@/modules/mirror/gestures";
import { HandDiagram } from "@/modules/study/HandDiagram";

const TILTS = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "-rotate-2", "rotate-1"];
const MAX_LETTERS = 8;

export function Fingerspell({ word, placeholder }: { word: string; placeholder: string }) {
  const letters = spellWord(word.toLowerCase()).slice(0, MAX_LETTERS);
  const shown = letters.length ? letters : spellWord(placeholder);
  const ghost = letters.length === 0;

  return (
    <div className="flex flex-wrap gap-3" aria-label={`fingerspelling ${word || placeholder}`}>
      {shown.map((id, i) => (
        <div
          key={`${id}-${i}`}
          className={`flex w-[76px] flex-col items-center rounded-2xl bg-surface p-2 pb-1.5 text-ink shadow-[0_3px_0_0_rgba(0,0,0,0.35)] transition duration-300 ${
            TILTS[i % TILTS.length]
          } ${ghost ? "opacity-40" : ""}`}
        >
          <HandDiagram gestureId={id} className="h-[72px] w-[60px]" label={`letter ${id.slice(-1)}`} />
          <span className="font-mono text-xs uppercase tracking-widest text-ink-soft">{id.slice(-1)}</span>
        </div>
      ))}
    </div>
  );
}
