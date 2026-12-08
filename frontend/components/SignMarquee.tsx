"use client";

import { HandGlyph, TINTS, type Tint } from "@/components/depth/Squircle3D";
import { GESTURE_LIST } from "@/modules/mirror/gestures";
import { signTitle } from "@/modules/mirror/signs";

const ROW = GESTURE_LIST.slice(0, 16);
const TINT_CYCLE: Tint[] = ["coral", "mint", "lilac", "sun", "peri"];

/**
 * a conveyor of real signs running across a night strip, tipped back in
 * perspective so the tiles feel like they're rolling past on a shelf.
 */
export function SignMarquee({ className = "" }: { className?: string }) {
  return (
    <div className={`hf-conveyor group relative isolate overflow-hidden py-10 ${className}`} aria-hidden>
      <div className="hf-conveyor-glow" />
      <div className="hf-conveyor-belt">
        <div className="flex w-max animate-marquee gap-5 group-hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex items-center gap-5 pr-5">
              {ROW.map((g, i) => {
                const tint = TINTS[TINT_CYCLE[i % TINT_CYCLE.length]];
                return (
                  <li key={`${copy}-${g.id}`} className="hf-conveyor-tile" style={{ ["--tile-glow" as string]: tint.glow }}>
                    <span className="hf-conveyor-icon" style={{ background: `linear-gradient(150deg, ${tint.jelly[0]}, ${tint.jelly[1]})` }}>
                      <HandGlyph sign={g.id} stroke="rgba(255,255,255,0.95)" dot="#ffffff" width={3} />
                    </span>
                    <span className="font-display text-xl font-semibold tracking-tight text-white md:text-2xl">{signTitle(g.id)}</span>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#15122b] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#15122b] to-transparent" />
    </div>
  );
}
