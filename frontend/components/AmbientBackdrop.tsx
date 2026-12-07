"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GESTURES, type GestureId } from "@/modules/mirror/gestures";
import { HAND_CONNECTIONS } from "@/modules/mirror/landmarks";

type Tint = "brand" | "mint" | "peach" | "lilac" | "sun";

type Floater = {
  sign: GestureId;
  label: string;
  /** position in % of the viewport */
  x: number;
  y: number;
  /** 0 = far away, 1 = close to the glass */
  depth: number;
  rot: number;
  tint: Tint;
  mobile?: boolean;
};

// a handful of real handshapes from the catalogue, scattered around the edges
const FLOATERS: Floater[] = [
  { sign: "letter_b", label: "b", x: 4, y: 14, depth: 0.85, rot: -10, tint: "brand", mobile: true },
  { sign: "letter_l", label: "l", x: 88, y: 10, depth: 0.55, rot: 12, tint: "mint", mobile: true },
  { sign: "letter_y", label: "y", x: 92, y: 46, depth: 0.95, rot: -6, tint: "peach" },
  { sign: "letter_v", label: "v", x: 2, y: 56, depth: 0.4, rot: 8, tint: "lilac" },
  { sign: "letter_c", label: "c", x: 80, y: 80, depth: 0.7, rot: 14, tint: "sun", mobile: true },
  { sign: "letter_a", label: "a", x: 12, y: 86, depth: 0.6, rot: -14, tint: "mint" },
  { sign: "letter_w", label: "w", x: 50, y: 4, depth: 0.25, rot: 4, tint: "lilac" },
  { sign: "letter_i", label: "i", x: 64, y: 92, depth: 0.3, rot: -8, tint: "brand" },
  { sign: "letter_f", label: "f", x: 30, y: 30, depth: 0.15, rot: 10, tint: "peach" },
  { sign: "letter_d", label: "d", x: 70, y: 28, depth: 0.12, rot: -12, tint: "mint" },
];

const TINT: Record<Tint, { stroke: string; dot: string; wash: string }> = {
  brand: { stroke: "#4b6eff", dot: "#4b6eff", wash: "rgba(75,110,255,0.10)" },
  mint: { stroke: "#2fae86", dot: "#3cc497", wash: "rgba(124,214,182,0.16)" },
  peach: { stroke: "#f08a5d", dot: "#ff9f6e", wash: "rgba(255,200,168,0.22)" },
  lilac: { stroke: "#8a6cff", dot: "#9a82ff", wash: "rgba(199,184,255,0.22)" },
  sun: { stroke: "#d9a400", dot: "#f2bb1a", wash: "rgba(255,214,107,0.22)" },
};

// camera pages are dark and full of video, the backdrop would only get in the way
const QUIET_ROUTES = ["/live", "/play"];

function HandShape({ sign, tint }: { sign: GestureId; tint: Tint }) {
  const pts = GESTURES[sign];
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const scale = 46 / Math.max(maxX - minX, maxY - minY);
  const ox = 32 - ((minX + maxX) / 2) * scale;
  const oy = 32 - ((minY + maxY) / 2) * scale;
  const at = (i: number) => ({ x: pts[i].x * scale + ox, y: pts[i].y * scale + oy });
  const c = TINT[tint];

  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
      <g stroke={c.stroke} strokeWidth={2.4} strokeLinecap="round" opacity={0.85}>
        {HAND_CONNECTIONS.map(([a, b]) => {
          const pa = at(a);
          const pb = at(b);
          return <line key={`${a}-${b}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} />;
        })}
      </g>
      {[4, 8, 12, 16, 20].map((i) => {
        const p = at(i);
        return <circle key={i} cx={p.x} cy={p.y} r={2.6} fill={c.dot} />;
      })}
      <circle cx={at(0).x} cy={at(0).y} r={3.2} fill={c.dot} opacity={0.7} />
    </svg>
  );
}

export function AmbientBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const quiet = QUIET_ROUTES.some((r) => pathname?.startsWith(r));

  useEffect(() => {
    const el = ref.current;
    if (!el || quiet) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      queue();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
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
      <div className="hf-depth-floor" />

      {FLOATERS.map((f, i) => {
        const size = 52 + f.depth * 52;
        const blur = (1 - f.depth) * 2.2;
        return (
          <div
            key={f.sign}
            className={`hf-floater ${f.mobile ? "" : "hidden md:block"}`}
            data-edge={f.x < 15 || f.x > 85 ? "" : undefined}
            style={
              {
                left: `${f.x}%`,
                top: `${f.y}%`,
                width: size,
                height: size,
                "--d": f.depth,
                zIndex: Math.round(f.depth * 10),
              } as React.CSSProperties
            }
          >
            <div
              className="hf-floater-card"
              style={{
                transform: `rotate(${f.rot}deg)`,
                filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
                opacity: 0.35 + f.depth * 0.45,
                animationDuration: `${9 + (i % 4) * 2.5}s`,
                animationDelay: `${-i * 1.7}s`,
                background: `linear-gradient(150deg, rgba(255,255,255,0.92), ${TINT[f.tint].wash})`,
              }}
            >
              <HandShape sign={f.sign} tint={f.tint} />
              <span className="hf-floater-label" style={{ color: TINT[f.tint].stroke }}>
                {f.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
