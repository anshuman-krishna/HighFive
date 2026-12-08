"use client";

import { useEffect, useRef } from "react";
import { HAND_CONNECTIONS, type Landmark } from "@/modules/mirror/landmarks";
import type { HandSide } from "@/modules/mirror/hands";
import { referenceFor } from "@/modules/mirror/signs";
import { shapeFor } from "@/modules/mirror/view";

type Props = {
  gestureId: string;
  userLandmarks: Landmark[] | null;
  /** which of the signer's hands the guide sits on */
  side?: HandSide;
  mirrored?: boolean;
  visible: boolean;
};

const DEFAULT_ANCHOR = { x: 0.5, y: 0.62 };
const DEFAULT_PALM_SPAN = 0.18;

export function GhostHand({ gestureId, userLandmarks, side = "right", mirrored = true, visible }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    if (!visible) return;

    const reference = shapeFor(referenceFor(gestureId), side);
    let anchor = DEFAULT_ANCHOR;
    let span = DEFAULT_PALM_SPAN;
    if (userLandmarks) {
      // the camera's x runs the other way to what's on screen
      anchor = { x: mirrored ? 1 - userLandmarks[0].x : userLandmarks[0].x, y: userLandmarks[0].y };
      const palm = userLandmarks[9];
      const dx = palm.x - userLandmarks[0].x;
      const dy = palm.y - userLandmarks[0].y;
      const dz = (palm.z ?? 0) - (userLandmarks[0].z ?? 0);
      span = Math.hypot(dx, dy, dz) || DEFAULT_PALM_SPAN;
    }

    // the shape is already in screen terms, so it's placed as is
    const project = (p: Landmark) => ({
      x: (anchor.x + p.x * span) * canvas.width,
      y: (anchor.y + p.y * span) * canvas.height,
    });

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#c7b8ff";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    for (const [a, b] of HAND_CONNECTIONS) {
      const pa = project(reference[a]);
      const pb = project(reference[b]);
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
    }
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.globalAlpha = 0.8;
    for (const point of reference) {
      const { x, y } = project(point);
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#c7b8ff";
      ctx.fill();
    }
    ctx.restore();
  }, [gestureId, userLandmarks, side, mirrored, visible]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
    />
  );
}
