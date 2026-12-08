"use client";

import { useEffect, useRef, useState } from "react";
import { HAND_CONNECTIONS, type Landmark } from "@/modules/mirror/landmarks";
import { useHandMode } from "@/lib/hand-mode";
import { baseReferenceFor, referenceFor } from "@/modules/mirror/signs";
import { otherSide, preferredSide, shapeFor } from "@/modules/mirror/view";

type Props = {
  gestureId: string;
  title: string;
  cadenceMs: number;
};

export function DemoLoop({ gestureId, title, cadenceMs }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const lead = preferredSide(useHandMode((s) => s.mode));

  useEffect(() => {
    startedAtRef.current = null;
    const tick = (now: number) => {
      if (startedAtRef.current == null) startedAtRef.current = now;
      const elapsed = (now - startedAtRef.current) % cadenceMs;
      const x = elapsed / cadenceMs;
      const eased = 0.5 - 0.5 * Math.cos(x * Math.PI * 2);
      setPhase(eased);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [cadenceMs, gestureId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas.getBoundingClientRect();
    if (canvas.width !== Math.round(width) || canvas.height !== Math.round(height)) {
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const leadShape = shapeFor(referenceFor(gestureId), lead);
    const baseRef = baseReferenceFor(gestureId);
    const baseShape = baseRef ? shapeFor(baseRef, otherSide(lead)) : null;
    const span = (baseShape ? 0.18 : 0.22) * canvas.height;
    // the hand breathes between mostly-formed and fully-formed, it never shrinks to a dot
    const grow = 0.7 + 0.3 * phase;

    // drawn the way the camera shows you, like a mirror: your right hand on
    // the right of the picture, thumb toward the middle. copy it as you see it.
    const drawHand = (shape: readonly Landmark[], anchorX: number, alpha: number) => {
      const anchor = { x: anchorX, y: 0.74 };
      const project = (i: number) => ({
        x: (anchor.x + shape[i].x * grow * (span / canvas.width)) * canvas.width,
        y: (anchor.y + shape[i].y * grow * (span / canvas.width)) * canvas.height,
      });
      ctx.strokeStyle = `rgba(255,255,255,${0.92 * alpha})`;
      ctx.shadowColor = "rgba(255, 150, 112, 0.6)";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const [a, b] of HAND_CONNECTIONS) {
        const pa = project(a);
        const pb = project(b);
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
      }
      ctx.stroke();
      for (let i = 0; i < shape.length; i += 1) {
        const { x, y } = project(i);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.95 * alpha})`;
        ctx.fill();
      }
    };

    if (baseShape) {
      const leadX = lead === "right" ? 0.66 : 0.34;
      drawHand(leadShape, leadX, 1);
      drawHand(baseShape, 1 - leadX, 0.75);
    } else {
      drawHand(leadShape, 0.5, 1);
    }
  }, [phase, gestureId, lead]);

  return (
    <div className="hf-demo-stage relative aspect-video w-full overflow-hidden rounded-[1.75rem]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="absolute left-3 top-3 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur">
        watch · {title} · copy it like a mirror
      </div>
      <div className="pointer-events-none absolute -bottom-12 left-1/2 h-24 w-2/3 -translate-x-1/2 rounded-[50%] bg-brand-500/30 blur-2xl" aria-hidden />
    </div>
  );
}
