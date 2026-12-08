import { bandFor, compareGesture, type CompareResult } from "./comparator";
import { handsForMode, type HandMode, type HandSide, type TrackedHand } from "./hands";
import type { Landmark } from "./landmarks";
import { baseReferenceFor, isTwoHand, referenceFor } from "./signs";

export type HandReading = {
  side: HandSide;
  landmarks: Landmark[];
  result: CompareResult;
  role: "lead" | "base" | "solo";
};

/**
 * no-hand: nothing in frame.
 * wrong-hand: a hand is in frame but the mode says to ignore it.
 * add-second-hand: a two-hand sign with only one hand showing.
 */
export type ReadingNote = "no-hand" | "wrong-hand" | "add-second-hand" | null;

export type SignReading = {
  hands: HandReading[];
  ignored: TrackedHand[];
  result: CompareResult | null;
  primary: Landmark[] | null;
  note: ReadingNote;
};

// one hand on a two-hand sign can get close, but never close enough to pass
const ONE_HAND_CAP = 0.45;

const EMPTY: SignReading = { hands: [], ignored: [], result: null, primary: null, note: "no-hand" };

function score(hand: TrackedHand, ref: readonly Landmark[]): CompareResult {
  return compareGesture(hand.landmarks, ref);
}

export function readSign(all: readonly TrackedHand[], signId: string, mode: HandMode): SignReading {
  if (all.length === 0) return EMPTY;
  const considered = handsForMode(all, mode);
  const ignored = all.filter((h) => !considered.includes(h));
  if (considered.length === 0) {
    return { ...EMPTY, ignored, note: "wrong-hand" };
  }

  const lead = referenceFor(signId);
  const base = baseReferenceFor(signId);

  if (!isTwoHand(signId) || base == null) {
    const readings = considered.map((hand) => ({
      side: hand.side,
      landmarks: hand.landmarks,
      result: score(hand, lead),
      role: "solo" as const,
    }));
    const best = readings.reduce((a, b) => (b.result.accuracy > a.result.accuracy ? b : a));
    return { hands: readings, ignored, result: best.result, primary: best.landmarks, note: null };
  }

  // two-hand sign, one-hand mode: practise the lead hand's part on its own
  if (mode !== "both") {
    const hand = considered[0];
    const result = score(hand, lead);
    return {
      hands: [{ side: hand.side, landmarks: hand.landmarks, result, role: "lead" }],
      ignored,
      result,
      primary: hand.landmarks,
      note: null,
    };
  }

  if (considered.length === 1) {
    const hand = considered[0];
    const asLead = score(hand, lead);
    const asBase = score(hand, base);
    const own = asLead.accuracy >= asBase.accuracy ? asLead : asBase;
    const capped = Math.min(own.accuracy, ONE_HAND_CAP);
    const result: CompareResult = { ...own, accuracy: capped, band: bandFor(capped) };
    return {
      hands: [{ side: hand.side, landmarks: hand.landmarks, result, role: asLead === own ? "lead" : "base" }],
      ignored,
      result,
      primary: hand.landmarks,
      note: "add-second-hand",
    };
  }

  // either hand can lead, so try both pairings and keep the better one
  const [a, b] = considered;
  const pairA = { lead: score(a, lead), base: score(b, base) };
  const pairB = { lead: score(b, lead), base: score(a, base) };
  const meanA = (pairA.lead.accuracy + pairA.base.accuracy) / 2;
  const meanB = (pairB.lead.accuracy + pairB.base.accuracy) / 2;
  const aLeads = meanA >= meanB;
  const leadHand = aLeads ? a : b;
  const baseHand = aLeads ? b : a;
  const pair = aLeads ? pairA : pairB;
  const accuracy = aLeads ? meanA : meanB;

  return {
    hands: [
      { side: leadHand.side, landmarks: leadHand.landmarks, result: pair.lead, role: "lead" },
      { side: baseHand.side, landmarks: baseHand.landmarks, result: pair.base, role: "base" },
    ],
    ignored,
    result: {
      accuracy,
      band: bandFor(accuracy),
      // coaching talks about the hand that is further off
      incorrectPoints:
        pair.lead.accuracy <= pair.base.accuracy ? pair.lead.incorrectPoints : pair.base.incorrectPoints,
    },
    primary: leadHand.landmarks,
    note: null,
  };
}
