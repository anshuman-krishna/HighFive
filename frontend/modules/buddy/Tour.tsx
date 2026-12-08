"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BuddyFigure } from "./BuddyFigure";

type Step = {
  target?: string;
  title: string;
  body: string;
};

const STEPS: Step[] = [
  {
    title: "hi, i'm hiffy!",
    body: "i'll show you around HighFive. it takes about half a minute, and you can stop whenever you like.",
  },
  {
    target: "nav-learn",
    title: "your path",
    body: "lessons laid out like a road, unit by unit. swipe or use the arrow keys to move along it. there's a surprise for me at every milestone.",
  },
  {
    target: "nav-mirror",
    title: "practice",
    body: "pick any sign and hold it up. fill the ring to lock it in and earn stars. use one hand or both.",
  },
  {
    target: "nav-live",
    title: "live",
    body: "sign freely, build a sentence word by word, then press play to hear it out loud.",
  },
  {
    target: "nav-leagues",
    title: "leagues",
    body: "a fresh league every monday. finish in the top five to climb from pebble all the way to galaxy.",
  },
  {
    target: "nav-more",
    title: "lots more",
    body: "quests, the shop, your badges, the alphabet, flashcards and printable cards all live in here.",
  },
  {
    target: "language",
    title: "ASL or LSF",
    body: "slide to switch between american and french sign language. every lesson and hint follows along.",
  },
  {
    target: "streak",
    title: "keep the flame going",
    body: "sign a little each day to grow your streak. a streak freeze from the shop covers a missed day.",
  },
  {
    target: "coins",
    title: "fives",
    body: "every sign you land earns fives. spend them on freezes, double-xp boosts and new colours for me.",
  },
  {
    target: "profile",
    title: "who's learning?",
    body: "switch between people here. everyone keeps their own streak and progress.",
  },
  {
    target: "buddy",
    title: "that's the tour!",
    body: "tap me whenever you want to see it again. now go make some signs.",
  },
];

type Rect = { top: number; left: number; width: number; height: number };

const PAD = 8;

function findTarget(id: string | undefined): HTMLElement | null {
  if (!id) return null;
  const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${id}"]`));
  // the first one that is actually on screen (nav links hide on small screens)
  return all.find((el) => el.getClientRects().length > 0 && el.offsetParent !== null) ?? null;
}

export function Tour({ onClose, onStep }: { onClose: () => void; onStep?: (pointing: boolean) => void }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  const measure = useCallback(() => {
    const el = findTarget(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
  }, [step.target]);

  useLayoutEffect(() => {
    const el = findTarget(step.target);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 40) el.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    measure();
    onStepRef.current?.(Boolean(el));
    const t = window.setTimeout(measure, 350);
    return () => window.clearTimeout(t);
  }, [step.target, measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [measure]);

  useEffect(() => {
    cardRef.current?.focus();
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // keep the card on screen: under the target if there's room, otherwise above it
  const cardWidth = 320;
  let cardStyle: React.CSSProperties;
  if (rect && typeof window !== "undefined") {
    const below = rect.top + rect.height + 12;
    const fitsBelow = below + 200 < window.innerHeight;
    const left = Math.min(Math.max(rect.left + rect.width / 2 - cardWidth / 2, 12), window.innerWidth - cardWidth - 12);
    cardStyle = fitsBelow
      ? { top: below, left, width: cardWidth }
      : { top: Math.max(rect.top - 12, 12), left, width: cardWidth, transform: "translateY(-100%)" };
  } else {
    cardStyle = { top: "50%", left: "50%", width: cardWidth, transform: "translate(-50%, -50%)" };
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="a quick tour of HighFive">
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl ring-2 ring-white/80 transition-all duration-300 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgba(26,29,38,0.55)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-ink/55" />
      )}
      <button type="button" className="absolute inset-0 cursor-default" aria-label="end the tour" onClick={onClose} tabIndex={-1} />

      <div
        ref={cardRef}
        tabIndex={-1}
        className="hf-bubble absolute rounded-3xl border border-white/60 bg-white p-5 shadow-lifted outline-none"
        style={cardStyle}
      >
        <div className="flex items-start gap-3">
          <BuddyFigure size={46} face="happy" act={index === 0 ? "wave" : "idle"} className="-ml-1 -mt-1 shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-lg font-bold leading-tight">{step.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.body}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1" aria-hidden>
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-brand-500" : "w-1.5 bg-ink/15"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {!last && (
              <button type="button" onClick={onClose} className="rounded-lg px-2.5 py-1 text-xs text-ink-faint hover:text-ink">
                skip
              </button>
            )}
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex((i) => i - 1)}
                className="rounded-lg bg-surface-muted px-3 py-1 text-xs font-medium hover:bg-ink/10"
              >
                back
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? onClose() : setIndex((i) => i + 1))}
              className="rounded-lg bg-ink px-3 py-1 text-xs font-medium text-white hover:bg-ink/85"
            >
              {last ? "let's go" : "next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
