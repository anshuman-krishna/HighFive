"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { GestureId } from "@/modules/mirror/gestures";
import { Squircle3D, type Finish, type Tint } from "./depth/Squircle3D";

type Thing = {
  /** % of the viewport; y runs past 100 so new things drift in as you scroll */
  x: number;
  y: number;
  /** px along the depth axis: negative is far behind the page, positive is near the glass */
  z: number;
  size: number;
  tint: Tint;
  finish: Finish;
  sign?: GestureId;
  label?: string;
  mobile?: boolean;
};

// near things sit at the edges so they never cover what you're reading;
// the far ones can wander behind the middle, small and hazy
const THINGS: Thing[] = [
  { x: 5, y: 16, z: 90, size: 104, tint: "peri", finish: "card", sign: "letter_b", label: "b", mobile: true },
  { x: 93, y: 12, z: -120, size: 92, tint: "mint", finish: "card", sign: "letter_l", label: "l", mobile: true },
  { x: 95, y: 52, z: 120, size: 116, tint: "coral", finish: "card", sign: "letter_y", label: "y" },
  { x: 3, y: 60, z: -60, size: 84, tint: "lilac", finish: "jelly" },
  { x: 88, y: 86, z: 40, size: 98, tint: "sun", finish: "card", sign: "letter_c", label: "c", mobile: true },
  { x: 9, y: 92, z: 10, size: 92, tint: "mint", finish: "card", sign: "letter_a", label: "a" },
  { x: 50, y: 6, z: -760, size: 120, tint: "lilac", finish: "card", sign: "letter_w", label: "w" },
  { x: 68, y: 30, z: -620, size: 110, tint: "mint", finish: "jelly" },
  { x: 30, y: 34, z: -840, size: 130, tint: "coral", finish: "card", sign: "letter_f", label: "f" },
  { x: 76, y: 62, z: -480, size: 96, tint: "peri", finish: "jelly" },
  { x: 22, y: 74, z: -560, size: 100, tint: "sun", finish: "jelly" },
  { x: 58, y: 96, z: -700, size: 120, tint: "peri", finish: "card", sign: "letter_i", label: "i" },
  { x: 15, y: 40, z: -320, size: 70, tint: "coral", finish: "jelly", mobile: true },
  { x: 84, y: 38, z: -260, size: 74, tint: "lilac", finish: "card", sign: "letter_v", label: "v" },
  // further down: these drift into view once you scroll
  { x: 6, y: 128, z: 60, size: 100, tint: "coral", finish: "card", sign: "letter_d", label: "d", mobile: true },
  { x: 94, y: 120, z: -40, size: 88, tint: "peri", finish: "jelly" },
  { x: 40, y: 132, z: -800, size: 140, tint: "mint", finish: "card", sign: "letter_u", label: "u" },
  { x: 72, y: 145, z: -420, size: 92, tint: "sun", finish: "card", sign: "letter_o", label: "o" },
  { x: 92, y: 160, z: 100, size: 108, tint: "lilac", finish: "card", sign: "letter_k", label: "k" },
  { x: 12, y: 170, z: -380, size: 86, tint: "mint", finish: "jelly" },
];

const PERSPECTIVE = 1000;
const NEAR = 140;
const FAR = -860;

// camera pages are dark and full of video, the backdrop would only get in the way
const QUIET_ROUTES = ["/live", "/play"];

export function AmbientBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const quiet = QUIET_ROUTES.some((r) => pathname?.startsWith(r));

  useEffect(() => {
    const el = ref.current;
    if (!el || quiet) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty("--hf-mx", mx.toFixed(3));
      el.style.setProperty("--hf-my", my.toFixed(3));
      el.style.setProperty("--hf-scroll", String(Math.round(window.scrollY)));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      queue();
    };
    if (!still) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    apply();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [quiet]);

  if (quiet) return null;

  return (
    <div ref={ref} className="hf-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="hf-orb hf-orb-a" />
      <div className="hf-orb hf-orb-b" />
      <div className="hf-orb hf-orb-c" />
      <div className="hf-horizon" />

      <div className="hf-stage">
        {THINGS.map((t, i) => {
          // 0 = far and hazy, 1 = right up against the glass
          const near = (t.z - FAR) / (NEAR - FAR);
          // where perspective actually puts it on screen: far things slide toward the middle
          const screenX = 50 + ((t.x - 50) * PERSPECTIVE) / (PERSPECTIVE - t.z);
          const behindText = screenX > 13 && screenX < 87;
          const blur = (near < 0.3 ? (0.3 - near) * 7 : 0) + (behindText ? 1.6 : 0);
          const opacity = behindText ? Math.min(0.32, 0.25 + near * 0.2) : 0.4 + near * 0.6;
          const bob = { animationDuration: `${7 + (i % 5) * 1.6}s`, animationDelay: `${-i * 1.3}s` };
          return (
            <div
              key={i}
              className={`hf-thing ${t.mobile ? "" : "hidden md:block"}`}
              data-edge={t.z > -200 && (t.x < 15 || t.x > 85) ? "" : undefined}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                transform: `translate3d(-50%, -50%, ${t.z}px)`,
                opacity,
                filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
              }}
            >
              <div className="hf-bob" style={bob}>
                <Squircle3D
                  size={t.size}
                  tint={t.tint}
                  finish={t.finish}
                  sign={t.sign}
                  label={t.label}
                  depth={t.finish === "jelly" ? 22 : 14}
                  spin={11 + (i % 4) * 3}
                  delay={-i * 2.1}
                  tilt={((i * 37) % 30) - 15}
                />
              </div>
              {near > 0.55 && <div className="hf-ground-shadow" style={{ width: t.size * 0.9, ...bob }} />}
            </div>
          );
        })}
      </div>
      <div className="hf-fog" />
    </div>
  );
}
