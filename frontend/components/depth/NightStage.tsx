import type { GestureId } from "@/modules/mirror/gestures";
import { Squircle3D, type Finish, type Tint } from "./Squircle3D";

type Piece = { x: number; y: number; z: number; size: number; tint: Tint; finish: Finish; sign?: GestureId };

const PIECES: Piece[] = [
  { x: 8, y: 22, z: 40, size: 92, tint: "coral", finish: "glass", sign: "letter_h" },
  { x: 90, y: 18, z: -180, size: 110, tint: "mint", finish: "glass", sign: "letter_l" },
  { x: 84, y: 78, z: 60, size: 84, tint: "peri", finish: "jelly" },
  { x: 14, y: 80, z: -260, size: 104, tint: "lilac", finish: "glass", sign: "letter_y" },
  { x: -8, y: 6, z: -620, size: 120, tint: "sun", finish: "glass", sign: "letter_v" },
  { x: 108, y: -4, z: -520, size: 70, tint: "coral", finish: "jelly" },
  { x: 112, y: 104, z: -700, size: 130, tint: "mint", finish: "glass", sign: "letter_w" },
];

// far pieces sit outside the frame on purpose: perspective pulls them back in
// toward the edges, never over the text

// fixed specks, so the sky is the same on the server and in the browser
const SPECKS = Array.from({ length: 46 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.678;
  return {
    // rounded so the server and the browser write exactly the same numbers
    x: Math.round((a - Math.floor(a)) * 10000) / 100,
    y: Math.round((b - Math.floor(b)) * 7000) / 100,
    s: Math.round((1 + ((i * 7) % 3) * 0.6) * 10) / 10,
    d: Math.round((i % 7) * 7) / 10,
  };
});

/**
 * the dark scene used behind night sections: aurora light, a horizon you can
 * almost walk to, and glass slabs drifting at different depths.
 */
export function NightStage({ pieces = "all", className = "" }: { pieces?: "all" | "few" | "none"; className?: string }) {
  const shown = pieces === "none" ? [] : pieces === "few" ? PIECES.slice(0, 3) : PIECES;
  return (
    <div className={`hf-night pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div className="hf-aurora hf-aurora-a" />
      <div className="hf-aurora hf-aurora-b" />
      <div className="hf-aurora hf-aurora-c" />
      {SPECKS.map((p, i) => (
        <span
          key={i}
          className="hf-speck"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, animationDelay: `${p.d}s` }}
        />
      ))}
      <div className="hf-night-floor" />
      <div className="hf-night-stage">
        {shown.map((p, i) => (
          <div
            key={i}
            className={`hf-thing ${i > 3 ? "hidden md:block" : ""}`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: `translate3d(-50%, -50%, ${p.z}px)`,
              opacity: p.z < -400 ? 0.55 : 0.9,
            }}
          >
            <div className="hf-bob" style={{ animationDuration: `${8 + i * 1.3}s`, animationDelay: `${-i * 1.7}s` }}>
              <Squircle3D
                size={p.size}
                tint={p.tint}
                finish={p.finish}
                sign={p.sign}
                depth={p.finish === "jelly" ? 20 : 12}
                spin={12 + (i % 3) * 3}
                delay={-i * 2.4}
                tilt={((i * 41) % 26) - 13}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="noise-overlay opacity-40 mix-blend-soft-light" />
    </div>
  );
}
