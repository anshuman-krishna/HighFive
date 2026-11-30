import type { HandLandmarkerOptions } from "@mediapipe/tasks-vision";

export const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
export const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.15/wasm";

type Delegate = NonNullable<NonNullable<HandLandmarkerOptions["baseOptions"]>["delegate"]>;

export function preferredDelegate(): Delegate {
  if (typeof navigator === "undefined") return "GPU";
  const ua = navigator.userAgent;
  const isWebKit = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua);
  return isWebKit ? "CPU" : "GPU";
}

export const HAND_LANDMARKER_OPTIONS = {
  runningMode: "VIDEO",
  numHands: 1,
  minHandDetectionConfidence: 0.5,
  minHandPresenceConfidence: 0.5,
  minTrackingConfidence: 0.5,
} satisfies Partial<HandLandmarkerOptions>;
