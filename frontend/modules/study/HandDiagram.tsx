"use client";

import { useHandMode } from "@/lib/hand-mode";
import { useMounted } from "@/lib/journey";
import type { GestureId } from "@/modules/mirror/gestures";
import { HAND_CONNECTIONS } from "@/modules/mirror/landmarks";
import { referenceFor } from "@/modules/mirror/signs";
import { preferredSide, shapeFor } from "@/modules/mirror/view";

type Props = {
  gestureId: GestureId;
  className?: string;
  label?: string;
};

const FINGERTIPS = new Set([4, 8, 12, 16, 20]);
const PAD = 0.3;

export function HandDiagram({ gestureId, className = "", label }: Props) {
  const mode = useHandMode((s) => s.mode);
  const mounted = useMounted();
  // drawn as you'd see your own hand in the camera; flips for left-hand mode
  const pts = shapeFor(referenceFor(gestureId), mounted ? preferredSide(mode) : "right");

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const w = maxX - minX + PAD * 2;
  const h = maxY - minY + PAD * 2;
  const r = Math.max(w, h) * 0.032;

  return (
    <svg
      viewBox={`${minX - PAD} ${minY - PAD} ${w} ${h}`}
      className={className}
      role="img"
      aria-label={label ?? `hand shape diagram`}
    >
      {HAND_CONNECTIONS.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={pts[a].x}
          y1={pts[a].y}
          x2={pts[b].x}
          y2={pts[b].y}
          className="stroke-ink/25"
          strokeWidth={r}
          strokeLinecap="round"
        />
      ))}
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={i === 0 ? r * 1.8 : FINGERTIPS.has(i) ? r * 1.5 : r}
          className={
            i === 0
              ? "fill-ink/70"
              : FINGERTIPS.has(i)
                ? "fill-brand-500"
                : "fill-ink/45"
          }
        />
      ))}
    </svg>
  );
}
