import { FilesetResolver, HandLandmarker, type HandLandmarkerOptions } from "@mediapipe/tasks-vision";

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

// two hands are always tracked; which ones count is decided by the hand mode
export const HAND_LANDMARKER_OPTIONS = {
  runningMode: "VIDEO",
  numHands: 2,
  minHandDetectionConfidence: 0.5,
  minHandPresenceConfidence: 0.5,
  minTrackingConfidence: 0.5,
} satisfies Partial<HandLandmarkerOptions>;

// mediapipe's wasm writes its own info/warning chatter (e.g. "INFO: Created
// TensorFlow Lite XNNPACK delegate for CPU.") to stderr, which lands in
// console.error and trips the next.js dev overlay. drop just those lines.
const WASM_NOISE = /^(INFO|W\d{4}|I\d{4}):|XNNPACK delegate|gl_context|OpenGL error checking/;
let consoleFiltered = false;
function silenceWasmNoise() {
  if (consoleFiltered || typeof console === "undefined") return;
  consoleFiltered = true;
  const original = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && WASM_NOISE.test(args[0])) return;
    original(...args);
  };
}

export async function createHandLandmarker(): Promise<HandLandmarker> {
  silenceWasmNoise();
  const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
  try {
    return await HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: preferredDelegate() },
      ...HAND_LANDMARKER_OPTIONS,
    });
  } catch (err) {
    // some gpus refuse the webgl delegate; the cpu path is slower but works everywhere
    if (preferredDelegate() === "CPU") throw err;
    return HandLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
      ...HAND_LANDMARKER_OPTIONS,
    });
  }
}
