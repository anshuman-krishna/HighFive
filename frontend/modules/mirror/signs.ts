import {
  ALPHABET_BY_ID,
  GESTURE_LIST,
  GESTURES,
  type GestureId,
  type LetterGestureId,
  type WordGestureId,
} from "./gestures";
import type { Landmark } from "./landmarks";

// signs made with both hands. each hand reuses a shape from the one-hand
// catalogue, so the scoring stays in step with the reference vectors.
export type TwoHandSignId =
  | "both_book"
  | "both_more"
  | "both_school"
  | "both_help"
  | "both_friend"
  | "both_play"
  | "both_finished"
  | "both_love"
  | "both_big"
  | "both_open"
  | "both_name"
  | "both_family"
  | "both_want"
  | "both_scared"
  | "both_rain"
  | "both_cold"
  | "both_car"
  | "both_again"
  | "both_doctor"
  | "both_night"
  | "both_baby"
  | "both_ball"
  | "both_now";

export type SignId = GestureId | TwoHandSignId;

export type TwoHandSign = {
  id: TwoHandSignId;
  title: string;
  hint: string;
  /** the hand that does the moving */
  lead: GestureId;
  /** the hand that holds still or mirrors */
  base: GestureId;
};

export const TWO_HAND_LIST: TwoHandSign[] = [
  { id: "both_book",     title: "book",     lead: "letter_b", base: "letter_b", hint: "press your palms together, then open them like the covers of a book." },
  { id: "both_more",     title: "more",     lead: "more",     base: "more",     hint: "pinch the fingertips of each hand and tap them together twice." },
  { id: "both_school",   title: "school",   lead: "school",   base: "letter_b", hint: "flat hand claps down twice onto your other open palm." },
  { id: "both_help",     title: "help",     lead: "help",     base: "letter_b", hint: "rest a thumbs-up fist on your open palm and lift both together." },
  { id: "both_friend",   title: "friend",   lead: "letter_x", base: "letter_x", hint: "hook your index fingers together, then swap which one is on top." },
  { id: "both_play",     title: "play",     lead: "play",     base: "play",     hint: "both hands in a 'y', thumbs and pinkies out, twist them gently." },
  { id: "both_finished", title: "all done", lead: "finished", base: "finished", hint: "both open hands, fingers spread, flip outward at the same time." },
  { id: "both_love",     title: "love",     lead: "letter_s", base: "letter_s", hint: "cross both fists over your heart and hold them close." },
  { id: "both_big",      title: "big",      lead: "letter_l", base: "letter_l", hint: "two 'l' hands start close together and pull apart." },
  { id: "both_open",     title: "open",     lead: "open",     base: "open",     hint: "flat hands side by side, then swing apart like double doors." },
  { id: "both_name",     title: "name",     lead: "letter_h", base: "letter_h", hint: "two-finger 'h' hands cross and tap each other twice." },
  { id: "both_family",   title: "family",   lead: "letter_f", base: "letter_f", hint: "two 'f' hands circle outward and meet again at the pinkies." },
  { id: "both_want",     title: "want",     lead: "want",     base: "want",     hint: "both claw hands, palms up, pull in toward your body." },
  { id: "both_scared",   title: "scared",   lead: "scared",   base: "scared",   hint: "both fists spring open in front of your chest, fingers wide." },
  { id: "both_rain",     title: "rain",     lead: "rain",     base: "rain",     hint: "curved hands drop down together with little fluttering taps." },
  { id: "both_cold",     title: "cold",     lead: "cold",     base: "cold",     hint: "both fists up near your shoulders, give them a shiver." },
  { id: "both_car",      title: "car",      lead: "letter_a", base: "letter_a", hint: "two fists grip an invisible wheel and steer side to side." },
  { id: "both_again",    title: "again",    lead: "again",    base: "letter_b", hint: "curved hand flips over and lands in your flat palm." },
  { id: "both_doctor",   title: "doctor",   lead: "doctor",   base: "letter_b", hint: "'d' hand taps the inside of your other wrist, like checking a pulse." },
  { id: "both_night",    title: "night",    lead: "night",    base: "letter_b", hint: "curved hand dips down over the back of your flat arm, a setting sun." },
  { id: "both_baby",     title: "baby",     lead: "baby",     base: "baby",     hint: "arms cradled one over the other, rock them side to side." },
  { id: "both_ball",     title: "ball",     lead: "ball",     base: "ball",     hint: "curve the fingers of both hands and touch the tips around a ball." },
  { id: "both_now",      title: "now",      lead: "now",      base: "now",      hint: "both bent hands drop down together, once, right here." },
];

export const TWO_HAND_SIGNS: Record<TwoHandSignId, TwoHandSign> = Object.fromEntries(
  TWO_HAND_LIST.map((s) => [s.id, s]),
) as Record<TwoHandSignId, TwoHandSign>;

export function isTwoHand(id: string): id is TwoHandSignId {
  return id in TWO_HAND_SIGNS;
}

export function isKnownSign(id: string): id is SignId {
  return id in GESTURES || isTwoHand(id);
}

const WORD_META = new Map<string, { title: string; hint: string }>(
  GESTURE_LIST.map((g) => [g.id, { title: g.title, hint: g.hint }]),
);

/** the shape for one hand; for two-hand signs this is the lead hand */
export function referenceFor(id: string): readonly Landmark[] {
  if (isTwoHand(id)) return GESTURES[TWO_HAND_SIGNS[id].lead];
  return GESTURES[id as GestureId] ?? GESTURES.hello;
}

export function baseReferenceFor(id: string): readonly Landmark[] | null {
  return isTwoHand(id) ? GESTURES[TWO_HAND_SIGNS[id].base] : null;
}

export function signTitle(id: string): string {
  if (isTwoHand(id)) return TWO_HAND_SIGNS[id].title;
  const word = WORD_META.get(id);
  if (word) return word.title;
  const letter = ALPHABET_BY_ID[id as LetterGestureId];
  if (letter) return `letter ${letter.letter}`;
  return id.replace(/^both_/, "").replace(/_/g, " ");
}

export function signHint(id: string): string {
  if (isTwoHand(id)) return TWO_HAND_SIGNS[id].hint;
  return WORD_META.get(id)?.hint ?? ALPHABET_BY_ID[id as LetterGestureId]?.hint ?? "";
}

export type SignCategory = {
  id: string;
  label: string;
  blurb: string;
  ids: SignId[];
};

const WORDS = (ids: WordGestureId[]) => ids;

export const SIGN_CATEGORIES: SignCategory[] = [
  {
    id: "greetings",
    label: "hello & manners",
    blurb: "the first signs most people learn.",
    ids: WORDS(["hello", "thank_you", "please", "sorry", "yes", "no", "good", "bad", "name"]),
  },
  {
    id: "needs",
    label: "everyday needs",
    blurb: "ask for what you need, when you need it.",
    ids: WORDS(["water", "food", "eat", "drink", "help", "bathroom", "more", "finished", "stop", "wait", "want", "pain", "sleep"]),
  },
  {
    id: "feelings",
    label: "feelings",
    blurb: "say how you feel without a word.",
    ids: WORDS(["happy", "sad", "angry", "scared", "tired", "love", "like"]),
  },
  {
    id: "people",
    label: "people",
    blurb: "the people around you.",
    ids: WORDS(["mom", "dad", "baby", "friend", "family", "doctor"]),
  },
  {
    id: "things",
    label: "places & things",
    blurb: "home, school and everything in between.",
    ids: WORDS(["home", "school", "book", "ball", "music", "car", "play", "open", "big", "small"]),
  },
  {
    id: "time",
    label: "time & moving",
    blurb: "when, where and which way.",
    ids: WORDS(["now", "today", "morning", "night", "again", "where", "come", "go"]),
  },
  {
    id: "nature",
    label: "animals & weather",
    blurb: "pets, sunshine and rainy days.",
    ids: WORDS(["dog", "cat", "fish", "sun", "rain", "hot", "cold"]),
  },
  {
    id: "two-hands",
    label: "two hands",
    blurb: "signs where both hands work together.",
    ids: TWO_HAND_LIST.map((s) => s.id),
  },
];
