import type { HandMode, HandSide } from "./hands";
import type { Landmark } from "./landmarks";

// every reference shape describes a right hand the way you see it on screen:
// the camera picture is mirrored, so the thumb of a right hand points toward
// the middle of the screen. a left hand is the same shape flipped. anything
// that draws a guide hand goes through here so they all agree.

export function shapeFor(points: readonly Landmark[], side: HandSide): Landmark[] {
  return side === "right" ? points.map((p) => ({ ...p })) : points.map((p) => ({ ...p, x: -p.x }));
}

/** the hand we show by default: the one being watched, or the right */
export function preferredSide(mode: HandMode): HandSide {
  return mode === "left" ? "left" : "right";
}

export function otherSide(side: HandSide): HandSide {
  return side === "left" ? "right" : "left";
}
