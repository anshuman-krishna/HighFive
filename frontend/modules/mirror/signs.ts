import { currentLanguage } from "@/lib/sign-language";
import {
  ALPHABET_BY_ID,
  GESTURE_LIST,
  GESTURES,
  NUMBER_LIST,
  WORD_CATEGORY,
  type GestureId,
  type LetterGestureId,
  type NumberGestureId,
  type WordGestureId,
} from "./gestures";
import type { Landmark } from "./landmarks";
import { describeShape, LSF_LETTERS, LSF_LETTER_WORDS, LSF_NUMBERS, LSF_TWO_HAND_TITLES, LSF_WORDS } from "./lsf";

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
  | "both_now"
  | "both_house"
  | "both_work"
  | "both_shoes"
  | "both_bread"
  | "both_cookie"
  | "both_read"
  | "both_write"
  | "both_walk"
  | "both_store"
  | "both_snow"
  | "both_excited"
  | "both_week"
  | "both_tree"
  | "both_bear"
  | "both_nervous"
  | "both_sign";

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
  { id: "both_house",    title: "house",    lead: "letter_b", base: "letter_b", hint: "flat hands meet at the fingertips like a roof, then slide down the walls." },
  { id: "both_work",     title: "work",     lead: "work",     base: "letter_s", hint: "fist taps twice on the back of your other fist." },
  { id: "both_shoes",    title: "shoes",    lead: "shoes",    base: "shoes",    hint: "two fists tap together at the sides, twice." },
  { id: "both_bread",    title: "bread",    lead: "bread",    base: "letter_b", hint: "flat hand slices down the back of your other hand." },
  { id: "both_cookie",   title: "cookie",   lead: "cookie",   base: "letter_b", hint: "claw hand twists on your flat palm, cutting cookies." },
  { id: "both_read",     title: "read",     lead: "read",     base: "letter_b", hint: "'v' hand scans down your flat palm." },
  { id: "both_write",    title: "write",    lead: "write",    base: "letter_b", hint: "pinched fingers scribble across your flat palm." },
  { id: "both_walk",     title: "walk",     lead: "walk",     base: "walk",     hint: "flat hands step forward, one after the other." },
  { id: "both_store",    title: "store",    lead: "store",    base: "store",    hint: "both pinched hands swing forward twice." },
  { id: "both_snow",     title: "snow",     lead: "snow",     base: "snow",     hint: "both open hands flutter down slowly." },
  { id: "both_excited",  title: "excited",  lead: "excited",  base: "excited",  hint: "middle fingers brush up the chest, taking turns." },
  { id: "both_week",     title: "week",     lead: "week",     base: "letter_b", hint: "index finger slides across your flat palm." },
  { id: "both_tree",     title: "tree",     lead: "tree",     base: "letter_b", hint: "elbow rests on the back of your flat hand, open hand twists." },
  { id: "both_bear",     title: "bear",     lead: "bear",     base: "bear",     hint: "arms crossed over the chest, claw hands scratch." },
  { id: "both_nervous",  title: "nervous",  lead: "nervous",  base: "nervous",  hint: "both loose hands tremble in front of you." },
  { id: "both_sign",     title: "sign",     lead: "sign",     base: "sign",     hint: "index fingers circle around each other, moving forward." },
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

const isLsf = () => currentLanguage() === "lsf";

function lsfEntry(id: string) {
  return LSF_WORDS[id as WordGestureId] ?? LSF_NUMBERS[id as NumberGestureId];
}

/** one hand's shape in the chosen sign language */
function shapeOf(id: string): readonly Landmark[] {
  if (isLsf()) {
    const shape = lsfEntry(id)?.shape;
    if (shape) return shape;
  }
  return GESTURES[id as GestureId] ?? GESTURES.hello;
}

/** the shape for one hand; for two-hand signs this is the lead hand */
export function referenceFor(id: string): readonly Landmark[] {
  if (isTwoHand(id)) return shapeOf(TWO_HAND_SIGNS[id].lead);
  return shapeOf(id);
}

export function baseReferenceFor(id: string): readonly Landmark[] | null {
  return isTwoHand(id) ? shapeOf(TWO_HAND_SIGNS[id].base) : null;
}

const NUMBER_META = new Map(NUMBER_LIST.map((n) => [n.id as string, n]));

/** the english name, whatever language is chosen */
export function englishTitle(id: string): string {
  if (isTwoHand(id)) return TWO_HAND_SIGNS[id].title;
  const word = WORD_META.get(id);
  if (word) return word.title;
  const letter = ALPHABET_BY_ID[id as LetterGestureId];
  if (letter) return `letter ${letter.letter}`;
  const number = NUMBER_META.get(id);
  if (number) return `number ${number.digit}`;
  return id.replace(/^both_/, "").replace(/_/g, " ");
}

export function signTitle(id: string): string {
  if (isLsf()) {
    if (isTwoHand(id) && LSF_TWO_HAND_TITLES[id]) return LSF_TWO_HAND_TITLES[id];
    const entry = lsfEntry(id);
    if (entry && !id.startsWith("num_")) return entry.title;
    const letter = ALPHABET_BY_ID[id as LetterGestureId];
    if (letter) return `lettre ${letter.letter}`;
    const number = NUMBER_META.get(id);
    if (number) return `chiffre ${number.digit}`;
  }
  return englishTitle(id);
}

/** words to fingerspell with a letter, in the chosen language */
export function letterWords(id: LetterGestureId): string[] {
  return isLsf() ? LSF_LETTER_WORDS[id] : ALPHABET_BY_ID[id].words;
}

/** what a letter looks like, in the chosen language */
export function letterShape(id: LetterGestureId): string {
  return isLsf() ? LSF_LETTERS[id].shape : ALPHABET_BY_ID[id].shape;
}

/**
 * a second name to show under the sign's own. the whole site is in french
 * while lsf is on, so the english gloss would only get in the way there.
 */
export function signGloss(_id: string): string | null {
  return null;
}

export function signHint(id: string): string {
  if (isLsf()) {
    if (isTwoHand(id)) {
      const lead = lsfEntry(TWO_HAND_SIGNS[id].lead)?.hint;
      return lead ? `à deux mains : ${lead}` : `à deux mains. ${describeShape(referenceFor(id))}`;
    }
    const entry = lsfEntry(id);
    if (entry?.hint) return entry.hint;
    if (LSF_LETTERS[id as LetterGestureId]) return LSF_LETTERS[id as LetterGestureId].hint;
    return describeShape(referenceFor(id));
  }
  if (isTwoHand(id)) return TWO_HAND_SIGNS[id].hint;
  return WORD_META.get(id)?.hint ?? ALPHABET_BY_ID[id as LetterGestureId]?.hint ?? NUMBER_META.get(id)?.hint ?? "";
}

export type SignCategory = {
  id: string;
  label: string;
  blurb: string;
  ids: SignId[];
};

const WORDS = (ids: WordGestureId[]) => ids;

/** newer words that belong to a category, in the order they were added */
const more = (category: string): WordGestureId[] =>
  (Object.entries(WORD_CATEGORY) as [WordGestureId, string][]).filter(([, c]) => c === category).map(([id]) => id);

export const SIGN_CATEGORIES: SignCategory[] = [
  {
    id: "greetings",
    label: "hello & manners",
    blurb: "the first signs most people learn.",
    ids: [...WORDS(["hello", "thank_you", "please", "sorry", "yes", "no", "good", "bad", "name"]), ...more("greetings")],
  },
  {
    id: "needs",
    label: "everyday needs",
    blurb: "ask for what you need, when you need it.",
    ids: [...WORDS(["water", "food", "eat", "drink", "help", "bathroom", "more", "finished", "stop", "wait", "want", "pain", "sleep"]), ...more("needs")],
  },
  {
    id: "feelings",
    label: "feelings",
    blurb: "say how you feel without a word.",
    ids: [...WORDS(["happy", "sad", "angry", "scared", "tired", "love", "like"]), ...more("feelings")],
  },
  {
    id: "people",
    label: "people",
    blurb: "the people around you.",
    ids: [...WORDS(["mom", "dad", "baby", "friend", "family", "doctor"]), ...more("people")],
  },
  {
    id: "things",
    label: "places & things",
    blurb: "home, school and everything in between.",
    ids: [...WORDS(["home", "school", "book", "ball", "music", "car", "play", "open", "big", "small"]), ...more("things")],
  },
  {
    id: "time",
    label: "time & moving",
    blurb: "when, where and which way.",
    ids: [...WORDS(["now", "today", "morning", "night", "again", "where", "come", "go"]), ...more("time")],
  },
  {
    id: "nature",
    label: "animals & weather",
    blurb: "pets, sunshine and rainy days.",
    ids: [...WORDS(["dog", "cat", "fish", "sun", "rain", "hot", "cold"]), ...more("nature")],
  },
  {
    id: "questions",
    label: "questions",
    blurb: "who, what, when, why, how.",
    ids: more("questions"),
  },
  {
    id: "food",
    label: "food & drink",
    blurb: "snack time, in sign.",
    ids: more("food"),
  },
  {
    id: "colours",
    label: "colours",
    blurb: "the whole box of crayons.",
    ids: more("colours"),
  },
  {
    id: "doing",
    label: "doing words",
    blurb: "learn, read, walk, give. verbs for every day.",
    ids: more("doing"),
  },
  {
    id: "places",
    label: "places",
    blurb: "out and about around town.",
    ids: more("places"),
  },
  {
    id: "numbers",
    label: "numbers",
    blurb: "counting from zero to ten.",
    ids: NUMBER_LIST.map((n) => n.id),
  },
  {
    id: "two-hands",
    label: "two hands",
    blurb: "signs where both hands work together.",
    ids: TWO_HAND_LIST.map((s) => s.id),
  },
];
