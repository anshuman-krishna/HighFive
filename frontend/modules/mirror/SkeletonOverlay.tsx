"use client";

import { currentLanguage } from "@/lib/sign-language";
import { useEffect, useRef } from "react";
import type { Band } from "./comparator";
import type { HandSide } from "./hands";
import { HAND_CONNECTIONS, type Landmark } from "./landmarks";
import type { HandReading } from "./scoring";

export type OverlayHand = {
  side: HandSide;
  landmarks: Landmark[];
  incorrectPoints: readonly number[];
  band: Band | null;
};

type Props = {
  hands: readonly OverlayHand[];
  /** hands in frame that the current hand mode ignores, drawn faintly */
  ignored?: readonly { landmarks: Landmark[] }[];
  mirrored?: boolean;
  showSides?: boolean;
};

const colorForBand: Record<Band, string> = {
  correct: "#7cd6b6",
  partial: "#ffc8a8",
  incorrect: "#ff8fa3",
};

export function toOverlayHands(readings: readonly HandReading[]): OverlayHand[] {
  return readings.map((r) => ({
    side: r.side,
    landmarks: r.landmarks,
    incorrectPoints: r.result.incorrectPoints,
    band: r.result.band,
  }));
}

export function SkeletonOverlay({ hands, ignored = [], mirrored = true, showSides = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(width * dpr);
    const h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const project = (p: Landmark) => ({
      x: (mirrored ? 1 - p.x : p.x) * width,
      y: p.y * height,
    });

    const drawBones = (landmarks: Landmark[], stroke: string, lineWidth: number) => {
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.strokeStyle = stroke;
      ctx.beginPath();
      for (const [a, b] of HAND_CONNECTIONS) {
        const pa = project(landmarks[a]);
        const pb = project(landmarks[b]);
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
      }
      ctx.stroke();
    };

    for (const hand of ignored) {
      drawBones(hand.landmarks, "rgba(255,255,255,0.22)", 2);
    }

    for (const hand of hands) {
      if (!hand.band) continue;
      const stroke = colorForBand[hand.band];
      const drifted = new Set(hand.incorrectPoints);
      drawBones(hand.landmarks, stroke, 3);

      for (let i = 0; i < hand.landmarks.length; i += 1) {
        const { x, y } = project(hand.landmarks[i]);
        const off = drifted.has(i);
        ctx.beginPath();
        ctx.arc(x, y, off ? 6 : 4, 0, Math.PI * 2);
        ctx.fillStyle = off ? "#ff6b85" : stroke;
        ctx.fill();
        if (off) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(255,107,133,0.55)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      if (showSides) {
        const wrist = project(hand.landmarks[0]);
        const fr = currentLanguage() === "lsf";
        const label = hand.side === "left" ? (fr ? "gauche" : "left") : fr ? "droite" : "right";
        ctx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
        const tw = ctx.measureText(label).width;
        const px = wrist.x - tw / 2 - 8;
        const py = wrist.y + 14;
        ctx.fillStyle = "rgba(26,29,38,0.72)";
        ctx.beginPath();
        ctx.roundRect(px, py, tw + 16, 20, 10);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, px + 8, py + 14);
      }
    }
  }, [hands, ignored, mirrored, showSides]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />;
}
