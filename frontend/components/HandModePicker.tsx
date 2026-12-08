"use client";

import { useId } from "react";
import { useHandMode } from "@/lib/hand-mode";
import { HAND_MODE_COPY, type HandMode } from "@/modules/mirror/hands";

const ORDER: HandMode[] = ["both", "left", "right"];

type Props = {
  tone?: "light" | "dark";
  /** shown under the options, e.g. when the current sign needs two hands */
  note?: string | null;
  className?: string;
};

export function HandModePicker({ tone = "light", note, className = "" }: Props) {
  const mode = useHandMode((s) => s.mode);
  const setMode = useHandMode((s) => s.setMode);
  const labelId = useId();
  const dark = tone === "dark";

  return (
    <div className={`flex flex-col gap-2 ${className}`} data-tour="hand-mode">
      <div className="flex flex-wrap items-center gap-3">
        <span
          id={labelId}
          className={`text-sm font-medium ${dark ? "text-white/70" : "text-ink-soft"}`}
        >
          which hands?
        </span>
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className={`inline-flex rounded-2xl p-1 ${
            dark ? "bg-white/10 ring-1 ring-white/15" : "bg-surface-muted ring-1 ring-ink/10"
          }`}
        >
          {ORDER.map((m) => {
            const selected = m === mode;
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMode(m)}
                className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                  selected
                    ? dark
                      ? "bg-white text-ink shadow-soft"
                      : "bg-white text-ink shadow-soft ring-1 ring-ink/10"
                    : dark
                      ? "text-white/70 hover:text-white"
                      : "text-ink-soft hover:text-ink"
                }`}
              >
                <HandsIcon mode={m} />
                {HAND_MODE_COPY[m].label}
              </button>
            );
          })}
        </div>
      </div>
      <p className={`text-xs ${dark ? "text-white/55" : "text-ink-faint"}`} aria-live="polite">
        {note ?? HAND_MODE_COPY[mode].detail}
      </p>
    </div>
  );
}

function Palm({ flip = false, x = 0, faded = false }: { flip?: boolean; x?: number; faded?: boolean }) {
  return (
    <g
      transform={`translate(${x} 0) ${flip ? "translate(12 0) scale(-1 1)" : ""}`}
      opacity={faded ? 0.35 : 1}
    >
      <path
        d="M3.2 8.4V4.3a1 1 0 0 1 2 0v3.4V2.6a1 1 0 0 1 2 0v5V3.2a1 1 0 0 1 2 0v5.2l.9-1.3a1 1 0 0 1 1.6 1.2l-2.3 3.5A3.6 3.6 0 0 1 6.4 13.4h-.3a2.9 2.9 0 0 1-2.9-2.9Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

function HandsIcon({ mode }: { mode: HandMode }) {
  return (
    <svg width="26" height="16" viewBox="0 0 26 16" aria-hidden className="shrink-0">
      {/* backs of both hands as the signer sees them: left on the left, thumbs inward */}
      <Palm x={0} faded={mode === "right"} />
      <Palm flip x={13} faded={mode === "left"} />
    </svg>
  );
}
