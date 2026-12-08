"use client";

import { useEffect } from "react";

const COLOURS = ["#ffd25e", "#ff7a59", "#f2689f", "#7b83f0", "#4cc79c"];

/** a little burst of confetti bits whenever a key-style button is pressed */
export function ClickSparks() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest(".hf-key, .hf-signin, .hf-lang, [data-sparkle]");
      if (!el || (el as HTMLButtonElement).disabled) return;
      for (let i = 0; i < 8; i++) {
        const s = document.createElement("span");
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.6;
        const dist = 26 + Math.random() * 26;
        s.className = "hf-spark";
        s.style.left = `${e.clientX}px`;
        s.style.top = `${e.clientY}px`;
        s.style.background = COLOURS[i % COLOURS.length];
        s.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
        s.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
        s.style.setProperty("--rot", `${Math.random() * 360}deg`);
        if (i % 3 === 0) s.style.borderRadius = "999px";
        document.body.appendChild(s);
        window.setTimeout(() => s.remove(), 650);
      }
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}
