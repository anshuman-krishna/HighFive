"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWearing } from "@/lib/journey";
import { useWallet } from "@/lib/rewards";
import { useAppStore, type MascotMood } from "@/lib/store";
import { BuddyFigure, type BuddyAct, type BuddyFace } from "./BuddyFigure";
import { SUMMON_EVENT } from "./summon";
import { Tour } from "./Tour";

const SEEN_KEY = "highfive:buddy:v1";
const HIDDEN_KEY = "highfive:buddy-hidden:v1";

type Reaction = { act: BuddyAct; face: BuddyFace; say: string | null; ms: number };

const REACTIONS: Record<MascotMood, Reaction | null> = {
  idle: null,
  celebrating: { act: "dance", face: "happy", say: "yes! you nailed it.", ms: 2700 },
  excited: { act: "jump", face: "happy", say: "you're on a roll!", ms: 1900 },
  happy: { act: "clap", face: "happy", say: "nice one!", ms: 1900 },
  encouraging: { act: "sad", face: "sad", say: "that one's tricky. try again, you've got this.", ms: 2600 },
};

const IDLE_ANTICS: { act: BuddyAct; face: BuddyFace }[] = [
  { act: "wave", face: "happy" },
  { act: "look", face: "open" },
  { act: "jump", face: "happy" },
  { act: "look", face: "open" },
];

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // storage can be blocked; the buddy just forgets
  }
}

export function Buddy() {
  const mood = useAppStore((s) => s.mascotMood);
  const wearing = useWearing();
  const skin = useWallet().skin;
  const setMood = useAppStore((s) => s.setMascotMood);

  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [act, setAct] = useState<BuddyAct>("idle");
  const [face, setFace] = useState<BuddyFace>("open");
  const [bubble, setBubble] = useState<string | null>(null);
  const [offerTour, setOfferTour] = useState(false);
  const [offerQuiet, setOfferQuiet] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [touring, setTouring] = useState(false);
  const resetRef = useRef<number | null>(null);

  const perform = useCallback((next: BuddyAct, nextFace: BuddyFace, say: string | null, ms: number) => {
    if (resetRef.current) window.clearTimeout(resetRef.current);
    setAct(next);
    setFace(nextFace);
    setBubble(say);
    resetRef.current = window.setTimeout(() => {
      resetRef.current = null;
      setAct("idle");
      setFace("open");
      setBubble(null);
    }, ms);
  }, []);

  useEffect(() => {
    setHidden(read(HIDDEN_KEY) === "1");
    setReady(true);
    if (read(SEEN_KEY) === "1") return;
    const t = window.setTimeout(() => {
      setOfferTour(true);
      perform("wave", "happy", null, 2200);
    }, 1400);
    return () => window.clearTimeout(t);
  }, [perform]);

  // the offer tucks itself away so it never sits over a button for long
  useEffect(() => {
    if (!offerTour) return;
    const t = window.setTimeout(() => setOfferQuiet(true), 12_000);
    return () => window.clearTimeout(t);
  }, [offerTour]);

  // react to what's happening in lessons, games and practice
  useEffect(() => {
    const reaction = REACTIONS[mood];
    if (!reaction) return;
    perform(reaction.act, reaction.face, reaction.say, reaction.ms);
    const settle = window.setTimeout(() => setMood("idle"), reaction.ms);
    return () => window.clearTimeout(settle);
  }, [mood, perform, setMood]);

  // every so often, a little something, so it feels alive without nagging
  useEffect(() => {
    if (hidden || touring) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(() => {
        // only when it isn't already busy reacting to something
        if (document.visibilityState === "visible" && !resetRef.current) {
          const pick = IDLE_ANTICS[Math.floor(Math.random() * IDLE_ANTICS.length)];
          perform(pick.act, pick.face, null, 2000);
        }
        schedule();
      }, 28_000 + Math.random() * 22_000);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [hidden, touring, perform]);

  useEffect(() => () => {
    if (resetRef.current) window.clearTimeout(resetRef.current);
  }, []);

  // the landing page hiffy flew down here: wake up, bounce, and open the menu
  useEffect(() => {
    const onSummon = () => {
      write(HIDDEN_KEY, null);
      setHidden(false);
      setOfferTour(false);
      perform("jump", "happy", null, 1800);
      setMenuOpen(true);
    };
    window.addEventListener(SUMMON_EVENT, onSummon);
    return () => window.removeEventListener(SUMMON_EVENT, onSummon);
  }, [perform]);

  const startTour = () => {
    write(SEEN_KEY, "1");
    setOfferTour(false);
    setMenuOpen(false);
    setTouring(true);
  };

  const dismissOffer = () => {
    write(SEEN_KEY, "1");
    setOfferTour(false);
  };

  const hide = () => {
    write(HIDDEN_KEY, "1");
    setHidden(true);
    setMenuOpen(false);
    setOfferTour(false);
  };

  const show = () => {
    write(HIDDEN_KEY, null);
    setHidden(false);
    perform("wave", "happy", "hi again!", 2000);
  };

  if (!ready) return null;

  if (hidden) {
    return (
      <button
        type="button"
        onClick={show}
        className="fixed bottom-4 left-4 z-40 grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/90 shadow-soft backdrop-blur transition hover:-translate-y-0.5 md:bottom-6 md:left-6"
        aria-label="bring hiffy back"
        title="bring hiffy back"
      >
        <BuddyFigure size={30} />
      </button>
    );
  }

  return (
    <>
      <div className="pointer-events-none fixed bottom-3 left-3 z-40 flex flex-col-reverse items-start gap-1 print:hidden md:bottom-5 md:left-5" data-tour="buddy">
        <button
          type="button"
          onClick={() => (offerTour ? startTour() : setMenuOpen((o) => !o))}
          onMouseEnter={() => !bubble && !menuOpen && act === "idle" && perform("look", "open", null, 1600)}
          aria-label={offerTour ? "take a quick tour with hiffy" : "hiffy, your practice buddy"}
          aria-expanded={menuOpen}
          className="pointer-events-auto relative origin-bottom-left scale-[0.8] rounded-full transition-transform duration-300 hover:-translate-y-1 focus-visible:-translate-y-1 md:scale-100"
        >
          <BuddyFigure act={act} face={face} size={78} wear={wearing} skin={skin} className="drop-shadow-[0_10px_18px_rgba(75,110,255,0.25)]" />
          {offerTour && offerQuiet && !bubble && (
            <span aria-hidden className="absolute -right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white shadow-soft ring-2 ring-white">
              ?
            </span>
          )}
        </button>

        {((offerTour && !offerQuiet) || bubble || menuOpen) && (
          <div className="hf-bubble pointer-events-auto relative ml-2 max-w-[14rem] rounded-2xl rounded-bl-md border border-ink/10 bg-white/95 px-3.5 py-2.5 text-sm text-ink shadow-lifted backdrop-blur">
            {menuOpen ? (
              <div className="flex flex-col gap-1.5">
                <p className="font-medium">hi, i&apos;m hiffy. what&apos;s up?</p>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={startTour} className="rounded-lg bg-ink px-2.5 py-1 text-xs font-medium text-white hover:bg-ink/85">
                    show me around
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      perform("dance", "happy", "woo!", 2700);
                    }}
                    className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium hover:bg-ink/10"
                  >
                    dance!
                  </button>
                  <button type="button" onClick={hide} className="rounded-lg px-2 py-1 text-xs text-ink-faint hover:text-ink">
                    hide for now
                  </button>
                </div>
              </div>
            ) : offerTour && !bubble ? (
              <div className="flex items-start gap-2">
                <button type="button" onClick={startTour} className="text-left">
                  <span className="font-semibold">need a tour?</span>{" "}
                  <span className="text-ink-soft">click on me!</span>
                </button>
                <button
                  type="button"
                  onClick={dismissOffer}
                  aria-label="no thanks"
                  className="-mr-1 -mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-muted hover:text-ink"
                >
                  ×
                </button>
              </div>
            ) : (
              <p aria-live="polite">{bubble}</p>
            )}
          </div>
        )}
      </div>

      {touring && (
        <Tour
          onStep={(pointing) => perform(pointing ? "point" : "wave", "happy", null, 60_000)}
          onClose={() => {
            setTouring(false);
            perform("clap", "happy", "have fun signing!", 2200);
          }}
        />
      )}
    </>
  );
}
