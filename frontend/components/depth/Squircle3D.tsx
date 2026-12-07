import type { CSSProperties } from "react";
import { GESTURES, type GestureId } from "@/modules/mirror/gestures";
import { HAND_CONNECTIONS } from "@/modules/mirror/landmarks";
import { isTwoHand, TWO_HAND_SIGNS } from "@/modules/mirror/signs";

export type Tint = "peri" | "mint" | "coral" | "lilac" | "sun";
export type Finish = "card" | "jelly" | "glass";

export const TINTS: Record<
  Tint,
  { stroke: string; dot: string; face: string; side: string; jelly: [string, string]; glow: string }
> = {
  peri: { stroke: "#5a62d9", dot: "#6a72e6", face: "#eef0ff", side: "#c9cdf7", jelly: ["#c3c8ff", "#8f97f5"], glow: "rgba(123,131,240,0.55)" },
  mint: { stroke: "#23a07a", dot: "#34bf92", face: "#e9faf3", side: "#b5e9d6", jelly: ["#b9f0dc", "#62cfa6"], glow: "rgba(98,207,166,0.5)" },
  coral: { stroke: "#e2603b", dot: "#ff7a52", face: "#fff1ea", side: "#ffcdb8", jelly: ["#ffd0bc", "#ff8a63"], glow: "rgba(255,122,82,0.5)" },
  lilac: { stroke: "#7d5cf0", dot: "#9478ff", face: "#f4f0ff", side: "#d9cdff", jelly: ["#e2d8ff", "#a993ff"], glow: "rgba(169,147,255,0.5)" },
  sun: { stroke: "#c78f00", dot: "#f0b411", face: "#fff8e3", side: "#ffe39a", jelly: ["#ffeab0", "#ffc941"], glow: "rgba(255,201,65,0.5)" },
};

/** draws a sign's hand shape; two-hand signs show their leading hand */
export function HandGlyph({ sign, stroke, dot, width = 2.4 }: { sign: string; stroke: string; dot: string; width?: number }) {
  const shape: GestureId | undefined = isTwoHand(sign) ? TWO_HAND_SIGNS[sign].lead : (sign as GestureId);
  const pts = GESTURES[shape];
  if (!pts) return null;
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
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden>
      <g stroke={stroke} strokeWidth={width} strokeLinecap="round">
        {HAND_CONNECTIONS.map(([a, b]) => {
          const pa = at(a);
          const pb = at(b);
          return <line key={`${a}-${b}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} />;
        })}
      </g>
      {[4, 8, 12, 16, 20].map((i) => {
        const p = at(i);
        return <circle key={i} cx={p.x} cy={p.y} r={width + 0.3} fill={dot} />;
      })}
      <circle cx={at(0).x} cy={at(0).y} r={width + 0.9} fill={dot} opacity={0.7} />
    </svg>
  );
}

type Props = {
  size: number;
  tint: Tint;
  finish?: Finish;
  sign?: GestureId;
  label?: string;
  /** thickness of the slab in px */
  depth?: number;
  spin?: number;
  delay?: number;
  tilt?: number;
  className?: string;
  style?: CSSProperties;
};

const LAYERS = 5;

/**
 * a rounded slab with real thickness: a front face plus a few stacked layers
 * behind it, so the edge shows whenever it turns.
 */
export function Squircle3D({
  size,
  tint,
  finish = "card",
  sign,
  label,
  depth = 14,
  spin = 14,
  delay = 0,
  tilt = 0,
  className = "",
  style,
}: Props) {
  const c = TINTS[tint];
  const side =
    finish === "glass" ? "rgba(255,255,255,0.08)" : finish === "jelly" ? c.jelly[1] : c.side;
  const front: CSSProperties =
    finish === "jelly"
      ? { background: `radial-gradient(120% 120% at 30% 20%, #ffffff 0%, ${c.jelly[0]} 28%, ${c.jelly[1]} 100%)` }
      : finish === "glass"
        ? {
            background: `linear-gradient(150deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 60%), radial-gradient(90% 90% at 70% 90%, ${c.glow}, transparent 70%)`,
            border: "1px solid rgba(255,255,255,0.28)",
          }
        : { background: `linear-gradient(150deg, #ffffff 10%, ${c.face} 100%)`, border: "1px solid rgba(255,255,255,0.95)" };

  return (
    <div
      className={`hf-slab ${className}`}
      style={
        {
          width: size,
          height: size,
          "--t": `${depth}px`,
          "--spin": `${spin}s`,
          "--delay": `${delay}s`,
          "--tilt": `${tilt}deg`,
          ...style,
        } as CSSProperties
      }
    >
      <div className="hf-slab-spin">
        {Array.from({ length: LAYERS }, (_, i) => (
          <div
            key={i}
            className="hf-slab-layer"
            style={{
              transform: `translateZ(${-((i + 1) / LAYERS) * depth}px)`,
              background: side,
              filter: `brightness(${1 - i * 0.05})`,
            }}
          />
        ))}
        <div className={`hf-slab-face hf-slab-${finish}`} style={front}>
          {sign && (
            <div className="absolute inset-[16%]">
              <HandGlyph
                sign={sign}
                stroke={finish === "glass" ? "rgba(255,255,255,0.85)" : finish === "jelly" ? "rgba(255,255,255,0.95)" : c.stroke}
                dot={finish === "glass" ? c.jelly[0] : finish === "jelly" ? "#ffffff" : c.dot}
              />
            </div>
          )}
          {label && (
            <span
              className="hf-slab-label"
              style={{ color: finish === "card" ? c.stroke : "rgba(255,255,255,0.85)" }}
            >
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
