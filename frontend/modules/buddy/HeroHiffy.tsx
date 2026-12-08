"use client";

import { useRef, useState } from "react";
import { BuddyFigure, type BuddyAct } from "./BuddyFigure";
import { SUMMON_EVENT } from "./summon";

const LINES = ["hi! i'm hiffy", "psst… tap me!", "i live down there ↙"];

/**
 * the big hiffy on the landing page. it perks up on hover, and a tap sends it
 * flying down to the corner, where the practice buddy opens up to say hello.
 */
export function HeroHiffy() {
  const wrap = useRef<HTMLButtonElement>(null);
  const [act, setAct] = useState<BuddyAct>("wave");
  const [line, setLine] = useState(0);
  const [away, setAway] = useState(false);

  const summon = () => {
    if (away) return;
    const el = wrap.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce || typeof el.animate !== "function") {
      window.dispatchEvent(new CustomEvent(SUMMON_EVENT));
      setLine(2);
      return;
    }

    // a copy of hiffy hops out of the hero and arcs down to the corner buddy
    const from = el.getBoundingClientRect();
    const corner = document.querySelector<HTMLElement>("[data-tour='buddy']")?.getBoundingClientRect();
    const toX = (corner ? corner.left + 20 : 24) - from.left;
    const toY = (corner ? corner.bottom - 90 : window.innerHeight - 110) - from.top;

    const ghost = el.cloneNode(true) as HTMLElement;
    ghost.removeAttribute("id");
    ghost.setAttribute("aria-hidden", "true");
    ghost.querySelector("[data-hiffy-line]")?.remove();
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      margin: "0",
      zIndex: "60",
      pointerEvents: "none",
    });
    document.body.appendChild(ghost);
    setAway(true);

    const flight = ghost.animate(
      [
        { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
        { transform: `translate(${toX * 0.35}px, ${Math.min(-90, toY * 0.1)}px) scale(0.95) rotate(-14deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${toX}px, ${toY}px) scale(0.6) rotate(-360deg)`, opacity: 0.2 },
      ],
      { duration: 900, easing: "cubic-bezier(0.45, 0, 0.25, 1)" },
    );
    flight.onfinish = () => {
      ghost.remove();
      window.dispatchEvent(new CustomEvent(SUMMON_EVENT));
      window.setTimeout(() => {
        setAway(false);
        setLine(2);
      }, 1400);
    };
  };

  return (
    <button
      ref={wrap}
      type="button"
      onClick={summon}
      onMouseEnter={() => {
        setAct("jump");
        setLine((l) => (l === 0 ? 1 : l));
      }}
      onMouseLeave={() => setAct("wave")}
      onFocus={() => setLine((l) => (l === 0 ? 1 : l))}
      aria-label="say hi to hiffy, your practice buddy in the corner"
      className={`group relative block cursor-pointer rounded-full outline-none transition duration-300 hover:-rotate-3 hover:scale-105 focus-visible:ring-4 focus-visible:ring-brand-300/60 ${
        away ? "scale-75 opacity-0" : "opacity-100"
      }`}
    >
      <BuddyFigure size={112} act={act} face="happy" className="drop-shadow-[0_18px_24px_rgba(75,110,255,0.3)] transition-[filter] duration-300 group-hover:drop-shadow-[0_22px_30px_rgba(242,80,138,0.35)]" />
      <span
        data-hiffy-line
        className="absolute -top-6 left-20 whitespace-nowrap rounded-2xl rounded-bl-md bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-lifted transition-transform duration-300 group-hover:-translate-y-1"
      >
        {LINES[line]}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute -right-1 top-6 text-lg opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100"
      >
        ✨
      </span>
    </button>
  );
}
