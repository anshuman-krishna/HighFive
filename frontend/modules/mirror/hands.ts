import type { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { LANDMARK_COUNT, type Landmark } from "./landmarks";

export type HandSide = "left" | "right";

/**
 * both: either hand, or both together, whichever shows up.
 * left / right: only that hand is watched, the other is ignored.
 */
export type HandMode = "both" | "left" | "right";

export type TrackedHand = {
  side: HandSide;
  landmarks: Landmark[];
  confidence: number;
};

// checked on real webcams: the model's label already names the signer's own
// hand, so it's used as is. with no label we fall back to position, which
// follows the same convention (the signer's right shows up on the image's right).
function sideFromLabel(label: string | undefined, wristX: number): HandSide {
  if (label === "Left") return "left";
  if (label === "Right") return "right";
  return wristX >= 0.5 ? "right" : "left";
}

export function readHands(detection: HandLandmarkerResult | null | undefined): TrackedHand[] {
  if (!detection?.landmarks?.length) return [];
  const hands: TrackedHand[] = [];
  detection.landmarks.forEach((points, i) => {
    if (!points || points.length !== LANDMARK_COUNT) return;
    const category = detection.handedness?.[i]?.[0] ?? detection.handednesses?.[i]?.[0];
    const landmarks = points.map((p) => ({ x: p.x, y: p.y, z: p.z }));
    hands.push({
      side: sideFromLabel(category?.categoryName, landmarks[0].x),
      landmarks,
      confidence: category?.score ?? 0.5,
    });
  });

  // two hands with the same label happens when the model is unsure: keep the
  // surer one and give the other hand the opposite side
  if (hands.length === 2 && hands[0].side === hands[1].side) {
    const [sure, unsure] = hands[0].confidence >= hands[1].confidence ? hands : [hands[1], hands[0]];
    unsure.side = sure.side === "left" ? "right" : "left";
  }
  return hands;
}

export function handsForMode(hands: readonly TrackedHand[], mode: HandMode): TrackedHand[] {
  if (mode === "both") return [...hands];
  return hands.filter((h) => h.side === mode);
}

export const HAND_MODE_COPY: Record<HandMode, { label: string; detail: string }> = {
  both: {
    label: "both hands",
    detail: "use either hand, or both. we follow whichever one shows up.",
  },
  left: {
    label: "left only",
    detail: "we only watch your left hand. your right can rest.",
  },
  right: {
    label: "right only",
    detail: "we only watch your right hand. your left can rest.",
  },
};
