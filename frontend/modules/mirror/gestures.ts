import type { Landmark } from "./landmarks";

export type WordGestureId =
  | "hello"
  | "thank_you"
  | "please"
  | "sorry"
  | "water"
  | "food"
  | "help"
  | "stop"
  | "yes"
  | "no"
  | "bathroom"
  | "pain"
  | "tired"
  | "play"
  | "sleep"
  | "drink"
  | "eat"
  | "friend"
  | "family"
  | "doctor"
  | "school"
  | "home"
  | "wait"
  | "come"
  | "go"
  | "more"
  | "finished"
  | "happy"
  | "sad"
  | "angry"
  | "scared"
  | "love"
  | "good"
  | "bad"
  | "want"
  | "like"
  | "mom"
  | "dad"
  | "baby"
  | "book"
  | "ball"
  | "music"
  | "hot"
  | "cold"
  | "where"
  | "name"
  | "again"
  | "now"
  | "today"
  | "night"
  | "morning"
  | "dog"
  | "cat"
  | "fish"
  | "sun"
  | "rain"
  | "car"
  | "open"
  | "big"
  | "small"
  | "boy"
  | "girl"
  | "man"
  | "woman"
  | "brother"
  | "sister"
  | "grandma"
  | "grandpa"
  | "teacher"
  | "me"
  | "you"
  | "we"
  | "who"
  | "what"
  | "when"
  | "why"
  | "how"
  | "excited"
  | "proud"
  | "sick"
  | "bored"
  | "nervous"
  | "calm"
  | "surprised"
  | "milk"
  | "apple"
  | "cookie"
  | "pizza"
  | "juice"
  | "bread"
  | "candy"
  | "red"
  | "blue"
  | "green"
  | "yellow"
  | "purple"
  | "color_orange"
  | "black"
  | "white"
  | "pink"
  | "brown"
  | "learn"
  | "work"
  | "know"
  | "think"
  | "understand"
  | "see"
  | "sign"
  | "read"
  | "write"
  | "walk"
  | "run"
  | "give"
  | "make"
  | "need"
  | "store"
  | "hospital"
  | "park"
  | "library"
  | "restaurant"
  | "tomorrow"
  | "yesterday"
  | "week"
  | "later"
  | "afternoon"
  | "bird"
  | "horse"
  | "cow"
  | "bear"
  | "rabbit"
  | "monkey"
  | "elephant"
  | "snow"
  | "wind"
  | "tree"
  | "flower"
  | "welcome"
  | "excuse_me"
  | "nice_to_meet"
  | "phone"
  | "computer"
  | "shoes"
  | "clothes"
  | "careful"
  | "police"
  | "fire"
  | "lost"
  | "call";

export type LetterGestureId =
  | "letter_a" | "letter_b" | "letter_c" | "letter_d" | "letter_e"
  | "letter_f" | "letter_g" | "letter_h" | "letter_i" | "letter_j"
  | "letter_k" | "letter_l" | "letter_m" | "letter_n" | "letter_o"
  | "letter_p" | "letter_q" | "letter_r" | "letter_s" | "letter_t"
  | "letter_u" | "letter_v" | "letter_w" | "letter_x" | "letter_y"
  | "letter_z";

export type NumberGestureId =
  | "num_0"
  | "num_1"
  | "num_2"
  | "num_3"
  | "num_4"
  | "num_5"
  | "num_6"
  | "num_7"
  | "num_8"
  | "num_9"
  | "num_10";

export type GestureId = WordGestureId | LetterGestureId | NumberGestureId;

type Reference = readonly Landmark[];
type ThumbState =
  | "side"
  | "across"
  | "up"
  | "between"
  | "pinch_index"
  | "touch_middle"
  | "corner"
  | "inline";
type FingerState = "ext" | "half" | "fold" | "tip_in" | "bent_tip";

const FINGER_BASE_X = [-0.22, 0.0, 0.22, 0.4] as const;

const THUMB_STATES: Record<ThumbState, [number, number, number][]> = {
  side:         [[-0.25, -0.15, 0.0], [-0.55, -0.3, -0.02], [-0.75, -0.5, -0.04], [-0.9, -0.7, -0.06]],
  across:       [[-0.2, -0.2, 0.0], [-0.1, -0.4, -0.05], [0.0, -0.5, -0.1], [0.1, -0.6, -0.15]],
  up:           [[-0.2, -0.25, 0.0], [-0.15, -0.55, -0.02], [-0.12, -0.8, -0.02], [-0.1, -1.0, -0.02]],
  between:      [[-0.2, -0.3, 0.0], [-0.15, -0.55, -0.05], [-0.1, -0.75, -0.05], [-0.08, -0.9, -0.05]],
  pinch_index:  [[-0.2, -0.25, 0.0], [-0.25, -0.5, -0.1], [-0.25, -0.75, -0.15], [-0.22, -0.9, -0.2]],
  touch_middle: [[-0.15, -0.35, -0.02], [-0.05, -0.6, -0.05], [0.05, -0.8, -0.1], [0.15, -0.95, -0.12]],
  corner:       [[-0.3, -0.2, 0.0], [-0.55, -0.3, -0.02], [-0.75, -0.4, -0.04], [-0.95, -0.55, -0.06]],
  inline:       [[-0.2, -0.2, 0.0], [-0.35, -0.3, -0.02], [-0.45, -0.5, -0.04], [-0.5, -0.7, -0.06]],
};

function finger(baseX: number, state: FingerState): [number, number, number][] {
  switch (state) {
    case "ext":
      return [
        [baseX, -0.95, 0.0],
        [baseX, -1.3, 0.0],
        [baseX, -1.55, 0.0],
        [baseX, -1.75, 0.0],
      ];
    case "half":
      return [
        [baseX, -0.95, 0.0],
        [baseX, -1.2, -0.1],
        [baseX, -1.2, -0.3],
        [baseX, -1.1, -0.4],
      ];
    case "fold":
      return [
        [baseX, -0.95, 0.0],
        [baseX, -1.1, -0.1],
        [baseX, -1.0, -0.25],
        [baseX, -0.85, -0.3],
      ];
    case "tip_in":
      return [
        [baseX, -0.95, 0.0],
        [baseX, -1.25, -0.05],
        [baseX * 0.5, -1.4, -0.15],
        [0.0, -1.5, -0.2],
      ];
    case "bent_tip":
      return [
        [baseX, -0.95, 0.0],
        [baseX, -1.25, 0.0],
        [baseX * 1.1, -1.45, -0.1],
        [baseX * 1.2, -1.5, -0.2],
      ];
  }
}

export type { ThumbState, FingerState };

/** builds a reference hand from a thumb pose and four finger poses */
export function buildShape(
  thumb: ThumbState,
  fingers: readonly [FingerState, FingerState, FingerState, FingerState],
  zShift = 0,
): Reference {
  return build(thumb, fingers, zShift);
}

function build(
  thumb: ThumbState,
  fingers: readonly [FingerState, FingerState, FingerState, FingerState],
  zShift = 0,
): Reference {
  const pts: [number, number, number][] = [[0, 0, 0]];
  for (const p of THUMB_STATES[thumb]) pts.push([p[0], p[1], p[2]]);
  for (let i = 0; i < 4; i += 1) {
    for (const p of finger(FINGER_BASE_X[i], fingers[i])) pts.push(p);
  }
  return pts.map(([x, y, z], idx) => ({
    x,
    y,
    z: idx === 0 ? z : z + zShift,
  }));
}

// keep in sync with vision/gestures/samples.py, same ids and vectors
export const WORD_GESTURES: Record<WordGestureId, Reference> = {
  hello:     build("side",         ["ext", "ext", "ext", "ext"]),
  thank_you: build("side",         ["ext", "ext", "ext", "ext"], -0.35),
  please:    build("side",         ["half", "half", "half", "half"]),
  sorry:     build("across",       ["fold", "fold", "fold", "fold"]),
  water:     build("across",       ["ext", "ext", "ext", "fold"]),
  food:      build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"]),
  help:      build("up",           ["fold", "fold", "fold", "fold"]),
  stop:      build("inline",       ["ext", "ext", "ext", "ext"], 0.35),
  yes:       build("across",       ["fold", "fold", "fold", "fold"], 0.2),
  no:        build("touch_middle", ["ext", "ext", "fold", "fold"]),
  bathroom:  build("between",      ["fold", "fold", "fold", "fold"]),
  pain:      build("across",       ["ext", "fold", "fold", "fold"]),
  tired:     build("across",       ["bent_tip", "bent_tip", "bent_tip", "bent_tip"]),
  play:      build("corner",       ["fold", "fold", "fold", "ext"]),
  sleep:     build("inline",       ["half", "half", "half", "half"], -0.25),
  drink:     build("side",         ["half", "half", "fold", "fold"], 0.15),
  eat:       build("inline",       ["half", "half", "half", "half"]),
  friend:    build("across",       ["ext", "fold", "fold", "fold"], -0.15),
  family:    build("pinch_index",  ["fold", "fold", "fold", "fold"], 0.10),
  doctor:    build("touch_middle", ["ext", "fold", "fold", "fold"], 0.15),
  school:    build("side",         ["ext", "ext", "ext", "ext"], 0.15),
  home:      build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], 0.15),
  wait:      build("side",         ["half", "half", "half", "half"], 0.20),
  come:      build("across",       ["ext", "fold", "fold", "fold"], 0.25),
  go:        build("up",           ["ext", "fold", "fold", "fold"]),
  more:      build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], -0.15),
  finished:  build("side",         ["ext", "ext", "ext", "ext"], -0.15),
  happy:     build("side",         ["ext", "ext", "ext", "ext"], 0.30),
  sad:       build("across",       ["ext", "ext", "ext", "ext"], -0.20),
  angry:     build("across",       ["bent_tip", "bent_tip", "bent_tip", "bent_tip"], 0.20),
  scared:    build("across",       ["bent_tip", "bent_tip", "bent_tip", "bent_tip"], -0.20),
  love:      build("across",       ["fold", "fold", "fold", "fold"], -0.20),
  good:      build("inline",       ["ext", "ext", "ext", "ext"]),
  bad:       build("inline",       ["ext", "ext", "ext", "ext"], -0.35),
  want:      build("side",         ["bent_tip", "bent_tip", "bent_tip", "bent_tip"]),
  like:      build("touch_middle", ["fold", "ext", "fold", "fold"]),
  mom:       build("corner",       ["ext", "ext", "ext", "ext"]),
  dad:       build("corner",       ["ext", "ext", "ext", "ext"], 0.25),
  baby:      build("inline",       ["fold", "fold", "fold", "fold"]),
  book:      build("between",      ["ext", "ext", "ext", "ext"]),
  ball:      build("pinch_index",  ["half", "half", "half", "half"]),
  music:     build("inline",       ["ext", "ext", "ext", "ext"], -0.15),
  hot:       build("up",           ["bent_tip", "bent_tip", "bent_tip", "bent_tip"]),
  cold:      build("up",           ["fold", "fold", "fold", "fold"], 0.25),
  where:     build("up",           ["ext", "fold", "fold", "fold"], 0.30),
  name:      build("inline",       ["ext", "ext", "fold", "fold"], 0.10),
  again:     build("touch_middle", ["half", "half", "half", "half"]),
  now:       build("up",           ["half", "half", "half", "half"]),
  today:     build("up",           ["half", "half", "half", "half"], 0.25),
  night:     build("corner",       ["half", "half", "half", "half"]),
  morning:   build("corner",       ["ext", "ext", "fold", "fold"]),
  dog:       build("touch_middle", ["bent_tip", "bent_tip", "bent_tip", "bent_tip"]),
  cat:       build("pinch_index",  ["ext", "ext", "fold", "fold"]),
  fish:      build("inline",       ["half", "half", "half", "half"], 0.20),
  sun:       build("up",           ["ext", "ext", "ext", "ext"]),
  rain:      build("between",      ["half", "half", "half", "half"]),
  car:       build("across",       ["fold", "fold", "fold", "fold"], 0.30),
  open:      build("between",      ["ext", "ext", "ext", "ext"], 0.20),
  big:       build("corner",       ["fold", "fold", "fold", "fold"]),
  small:     build("corner",       ["fold", "fold", "fold", "fold"], 0.20),
  boy:           build("pinch_index",  ["half", "half", "half", "half"], 0.20),
  girl:          build("up",           ["fold", "fold", "fold", "fold"], -0.25),
  man:           build("side",         ["ext", "ext", "ext", "ext"], -0.25),
  woman:         build("corner",       ["ext", "ext", "ext", "ext"], -0.15),
  brother:       build("up",           ["ext", "fold", "fold", "fold"], 0.15),
  sister:        build("up",           ["ext", "fold", "fold", "fold"], -0.30),
  grandma:       build("corner",       ["ext", "ext", "ext", "ext"], -0.30),
  grandpa:       build("corner",       ["ext", "ext", "ext", "ext"], 0.35),
  teacher:       build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], 0.30),
  me:            build("across",       ["ext", "fold", "fold", "fold"], -0.30),
  you:           build("across",       ["ext", "fold", "fold", "fold"], 0.35),
  we:            build("across",       ["ext", "fold", "fold", "fold"], -0.05),
  who:           build("up",           ["bent_tip", "fold", "fold", "fold"]),
  what:          build("side",         ["half", "half", "half", "half"], -0.20),
  when:          build("across",       ["ext", "fold", "fold", "fold"], 0.10),
  why:           build("corner",       ["fold", "fold", "fold", "ext"], -0.15),
  how:           build("across",       ["half", "half", "half", "half"], 0.15),
  excited:       build("side",         ["ext", "half", "ext", "ext"]),
  proud:         build("up",           ["fold", "fold", "fold", "fold"], 0.08),
  sick:          build("side",         ["ext", "half", "ext", "ext"], 0.20),
  bored:         build("across",       ["ext", "fold", "fold", "fold"], 0.20),
  nervous:       build("side",         ["half", "half", "half", "half"], 0.30),
  calm:          build("inline",       ["ext", "ext", "ext", "ext"], 0.15),
  surprised:     build("pinch_index",  ["fold", "fold", "fold", "fold"], -0.20),
  milk:          build("side",         ["fold", "fold", "fold", "fold"]),
  apple:         build("across",       ["bent_tip", "fold", "fold", "fold"], 0.20),
  cookie:        build("touch_middle", ["bent_tip", "bent_tip", "bent_tip", "bent_tip"], 0.20),
  pizza:         build("across",       ["bent_tip", "bent_tip", "fold", "fold"]),
  juice:         build("across",       ["fold", "fold", "fold", "ext"], -0.15),
  bread:         build("inline",       ["ext", "ext", "ext", "ext"], 0.25),
  candy:         build("across",       ["ext", "fold", "fold", "fold"], 0.12),
  red:           build("across",       ["ext", "fold", "fold", "fold"], -0.22),
  blue:          build("across",       ["ext", "ext", "ext", "ext"], 0.20),
  green:         build("up",           ["ext", "fold", "fold", "fold"], 0.25),
  yellow:        build("corner",       ["fold", "fold", "fold", "ext"], 0.20),
  purple:        build("between",      ["ext", "half", "fold", "fold"], -0.10),
  color_orange:  build("across",       ["fold", "fold", "fold", "fold"], 0.15),
  black:         build("across",       ["ext", "fold", "fold", "fold"], 0.30),
  white:         build("side",         ["ext", "ext", "ext", "ext"], -0.30),
  pink:          build("between",      ["ext", "half", "fold", "fold"], 0.15),
  brown:         build("across",       ["ext", "ext", "ext", "ext"], -0.12),
  learn:         build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], 0.25),
  work:          build("across",       ["fold", "fold", "fold", "fold"], -0.30),
  know:          build("side",         ["ext", "ext", "ext", "ext"], 0.10),
  think:         build("across",       ["ext", "fold", "fold", "fold"], -0.25),
  understand:    build("across",       ["ext", "fold", "fold", "fold"], 0.08),
  see:           build("across",       ["ext", "ext", "fold", "fold"], 0.25),
  sign:          build("across",       ["ext", "fold", "fold", "fold"], -0.35),
  read:          build("across",       ["ext", "ext", "fold", "fold"], -0.15),
  write:         build("pinch_index",  ["fold", "fold", "fold", "fold"], -0.15),
  walk:          build("inline",       ["ext", "ext", "ext", "ext"], 0.30),
  run:           build("up",           ["ext", "fold", "fold", "fold"], -0.15),
  give:          build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], -0.25),
  make:          build("across",       ["fold", "fold", "fold", "fold"], -0.25),
  need:          build("across",       ["bent_tip", "fold", "fold", "fold"], -0.20),
  store:         build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], 0.35),
  hospital:      build("inline",       ["ext", "ext", "fold", "fold"], -0.15),
  park:          build("between",      ["ext", "half", "fold", "fold"], 0.30),
  library:       build("up",           ["ext", "fold", "fold", "fold"], 0.35),
  restaurant:    build("across",       ["ext", "half", "fold", "fold"], 0.20),
  tomorrow:      build("up",           ["fold", "fold", "fold", "fold"], -0.30),
  yesterday:     build("corner",       ["fold", "fold", "fold", "ext"], -0.25),
  week:          build("across",       ["ext", "fold", "fold", "fold"], 0.18),
  later:         build("up",           ["ext", "fold", "fold", "fold"], 0.10),
  afternoon:     build("inline",       ["ext", "ext", "ext", "ext"], -0.25),
  bird:          build("pinch_index",  ["fold", "fold", "fold", "fold"], 0.25),
  horse:         build("between",      ["ext", "ext", "fold", "fold"]),
  cow:           build("corner",       ["fold", "fold", "fold", "ext"], 0.30),
  bear:          build("across",       ["bent_tip", "bent_tip", "bent_tip", "bent_tip"], 0.35),
  rabbit:        build("across",       ["ext", "ext", "fold", "fold"], -0.30),
  monkey:        build("side",         ["bent_tip", "bent_tip", "bent_tip", "bent_tip"], 0.20),
  elephant:      build("inline",       ["ext", "ext", "ext", "ext"], -0.28),
  snow:          build("side",         ["half", "half", "half", "half"], -0.30),
  wind:          build("side",         ["ext", "ext", "ext", "ext"], 0.35),
  tree:          build("corner",       ["ext", "ext", "ext", "ext"], 0.10),
  flower:        build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], -0.35),
  welcome:       build("inline",       ["ext", "ext", "ext", "ext"], 0.08),
  excuse_me:     build("inline",       ["half", "half", "half", "half"], 0.30),
  nice_to_meet:  build("inline",       ["ext", "ext", "ext", "ext"], -0.08),
  phone:         build("corner",       ["fold", "fold", "fold", "ext"], -0.32),
  computer:      build("side",         ["half", "half", "half", "half"], -0.15),
  shoes:         build("across",       ["fold", "fold", "fold", "fold"], 0.35),
  clothes:       build("side",         ["ext", "ext", "ext", "ext"], 0.20),
  careful:       build("between",      ["ext", "half", "fold", "fold"], 0.10),
  police:        build("side",         ["half", "half", "half", "half"], 0.35),
  fire:          build("up",           ["ext", "ext", "ext", "ext"], 0.20),
  lost:          build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], -0.05),
  call:          build("corner",       ["fold", "fold", "fold", "ext"], 0.15),
};

// kept apart from words so live mode does not match letters
export const ALPHABET_GESTURES: Record<LetterGestureId, Reference> = {
  letter_a: build("up",           ["fold", "fold", "fold", "fold"], -0.10),
  letter_b: build("across",       ["ext", "ext", "ext", "ext"]),
  letter_c: build("side",         ["half", "half", "half", "half"], -0.10),
  letter_d: build("pinch_index",  ["ext", "fold", "fold", "fold"]),
  letter_e: build("across",       ["fold", "fold", "fold", "fold"], -0.10),
  letter_f: build("pinch_index",  ["fold", "ext", "ext", "ext"]),
  letter_g: build("up",           ["ext", "fold", "fold", "fold"], 0.20),
  letter_h: build("inline",       ["ext", "ext", "fold", "fold"]),
  letter_i: build("across",       ["fold", "fold", "fold", "ext"]),
  letter_j: build("across",       ["fold", "fold", "fold", "ext"], 0.15),
  letter_k: build("between",      ["ext", "half", "fold", "fold"]),
  letter_l: build("up",           ["ext", "fold", "fold", "fold"], -0.05),
  letter_m: build("between",      ["fold", "fold", "fold", "fold"], 0.10),
  letter_n: build("between",      ["fold", "fold", "fold", "fold"], -0.10),
  letter_o: build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], 0.05),
  letter_p: build("between",      ["ext", "half", "fold", "fold"], -0.25),
  letter_q: build("up",           ["ext", "fold", "fold", "fold"], -0.20),
  letter_r: build("across",       ["ext", "half", "fold", "fold"]),
  letter_s: build("across",       ["fold", "fold", "fold", "fold"], 0.10),
  letter_t: build("between",      ["fold", "fold", "fold", "fold"], 0.25),
  letter_u: build("across",       ["ext", "ext", "fold", "fold"]),
  letter_v: build("across",       ["ext", "ext", "fold", "fold"], 0.15),
  letter_w: build("across",       ["ext", "ext", "ext", "fold"], 0.10),
  letter_x: build("across",       ["bent_tip", "fold", "fold", "fold"]),
  letter_y: build("corner",       ["fold", "fold", "fold", "ext"], 0.05),
  letter_z: build("across",       ["ext", "fold", "fold", "fold"], 0.05),
};

// counting, also kept apart from words
export const NUMBER_GESTURES: Record<NumberGestureId, Reference> = {
  num_0:         build("pinch_index",  ["tip_in", "tip_in", "tip_in", "tip_in"], 0.20),
  num_1:         build("across",       ["ext", "fold", "fold", "fold"], 0.32),
  num_2:         build("across",       ["ext", "ext", "fold", "fold"], 0.30),
  num_3:         build("side",         ["ext", "ext", "fold", "fold"]),
  num_4:         build("across",       ["ext", "ext", "ext", "ext"], 0.25),
  num_5:         build("side",         ["ext", "ext", "ext", "ext"], 0.25),
  num_6:         build("across",       ["ext", "ext", "ext", "fold"], -0.25),
  num_7:         build("across",       ["ext", "ext", "fold", "ext"]),
  num_8:         build("touch_middle", ["ext", "fold", "ext", "ext"]),
  num_9:         build("pinch_index",  ["fold", "ext", "ext", "ext"], 0.20),
  num_10:        build("up",           ["fold", "fold", "fold", "fold"], 0.35),
};

export const GESTURES: Record<GestureId, Reference> = {
  ...WORD_GESTURES,
  ...ALPHABET_GESTURES,
  ...NUMBER_GESTURES,
};

export const GESTURE_LIST: { id: WordGestureId; title: string; hint: string }[] = [
  { id: "hello",     title: "hello",     hint: "open palm, fingers up, gentle wave." },
  { id: "thank_you", title: "thank you", hint: "flat hand from chin outward, palm tilted toward you." },
  { id: "please",    title: "please",    hint: "soft open hand, fingers half-curled, circling at the chest." },
  { id: "sorry",     title: "sorry",     hint: "closed fist, thumb across, small circle over the chest." },
  { id: "water",     title: "water",     hint: "'w' shape, index, middle, ring up; thumb across palm." },
  { id: "food",      title: "food",      hint: "pinch all fingertips together, tap toward the mouth." },
  { id: "help",      title: "help",      hint: "thumb up, fingers curled, lifted on the other palm." },
  { id: "stop",      title: "stop",      hint: "flat palm forward, fingers straight up, held still." },
  { id: "yes",       title: "yes",       hint: "closed fist, small nod motion, keep it steady." },
  { id: "no",        title: "no",        hint: "index and middle extended, snap down to thumb." },
  { id: "bathroom",  title: "bathroom",  hint: "fist with thumb peeking between index and middle, shake gently." },
  { id: "pain",      title: "pain",      hint: "index finger out, jab forward, one short point." },
  { id: "tired",     title: "tired",     hint: "fingers drooping at the second knuckle, loose and heavy." },
  { id: "play",      title: "play",      hint: "'y' hand, thumb and pinky out, other fingers curled; shake." },
  { id: "sleep",     title: "sleep",     hint: "soft fingers drifting down the face, palm turning inward." },
  { id: "drink",     title: "drink",     hint: "c-shape hand tilted back, like holding a cup to your lips." },
  { id: "eat",       title: "eat",       hint: "relaxed flat hand, fingertips tapping toward the mouth." },
  { id: "friend",    title: "friend",    hint: "hook index fingers together, swap which is on top." },
  { id: "family",    title: "family",    hint: "pinch hand sweeping in a circle, everyone together." },
  { id: "doctor",    title: "doctor",    hint: "'d' hand tapped on the opposite wrist, taking a pulse." },
  { id: "school",    title: "school",    hint: "flat palms clapping twice, calling attention." },
  { id: "home",      title: "home",      hint: "pinched fingertips from cheek to jaw, where you eat and sleep." },
  { id: "wait",      title: "wait",      hint: "open hands, fingers half-curled, held up with a small wiggle." },
  { id: "come",      title: "come",      hint: "index finger beckoning toward you, palm up." },
  { id: "go",        title: "go",        hint: "index finger pointing outward, thumb up, off you go." },
  { id: "more",      title: "more",      hint: "pinched fingertips tapped together twice." },
  { id: "finished",  title: "finished",  hint: "open palms flipped outward, all done." },
  { id: "happy",     title: "happy",     hint: "flat hand brushing upward on the chest, light and quick." },
  { id: "sad",       title: "sad",       hint: "open hand slides down in front of the face, fingers loose." },
  { id: "angry",     title: "angry",     hint: "claw hand at the face, pulled away sharply." },
  { id: "scared",    title: "scared",    hint: "claw hands spring open in front of the chest." },
  { id: "love",      title: "love",      hint: "fists crossed over the heart, held close." },
  { id: "good",      title: "good",      hint: "flat hand from the chin lands palm up, like offering it." },
  { id: "bad",       title: "bad",       hint: "flat hand from the chin flips palm down." },
  { id: "want",      title: "want",      hint: "claw hands pulled in toward your body, dragging it closer." },
  { id: "like",      title: "like",      hint: "thumb and middle finger draw out from the chest and pinch." },
  { id: "mom",       title: "mom",       hint: "open hand, fingers spread, thumb taps the chin." },
  { id: "dad",       title: "dad",       hint: "open hand, fingers spread, thumb taps the forehead." },
  { id: "baby",      title: "baby",      hint: "arms stacked and rocking, like holding a newborn." },
  { id: "book",      title: "book",      hint: "flat palms together, then open like a book's covers." },
  { id: "ball",      title: "ball",      hint: "curved fingers tap together around an invisible ball." },
  { id: "music",     title: "music",     hint: "flat hand waves back and forth over the forearm." },
  { id: "hot",       title: "hot",       hint: "claw hand at the mouth, twisted away fast." },
  { id: "cold",      title: "cold",      hint: "both fists raised and shaking, shoulders tight." },
  { id: "where",     title: "where",     hint: "index finger up, wagging side to side." },
  { id: "name",      title: "name",      hint: "two fingers of each hand crossed and tapped, like a quick 'x'." },
  { id: "again",     title: "again",     hint: "curved hand swings up and taps into the flat opposite palm." },
  { id: "now",       title: "now",       hint: "both bent hands drop down once together, right here, right now." },
  { id: "today",     title: "today",     hint: "the 'now' motion repeated, settling on the day you're in." },
  { id: "night",     title: "night",     hint: "curved hand bends down over the back of the other, like a setting sun." },
  { id: "morning",   title: "morning",   hint: "flat hand rises up from inside the opposite elbow, sun coming up." },
  { id: "dog",       title: "dog",       hint: "pat your leg, then snap, like calling a puppy over." },
  { id: "cat",       title: "cat",       hint: "pinched fingers stroke outward from the cheek, drawing whiskers." },
  { id: "fish",      title: "fish",      hint: "flat hand wiggles forward through the water, fingers loose." },
  { id: "sun",       title: "sun",       hint: "fingers point up and open out wide, rays spreading from a circle." },
  { id: "rain",      title: "rain",      hint: "curved hands drop down in little taps, fingers fluttering." },
  { id: "car",       title: "car",       hint: "both fists grip an invisible wheel and turn side to side." },
  { id: "open",      title: "open",      hint: "flat hands start together, then swing apart like double doors." },
  { id: "big",       title: "big",       hint: "two 'l' hands pull apart to show something large." },
  { id: "small",     title: "small",     hint: "flat hands come close together, just a little gap between them." },
  { id: "boy", title: "boy", hint: "flat hand at the forehead closes like grabbing the brim of a cap." },
  { id: "girl", title: "girl", hint: "thumb of a fist traces down along the jaw." },
  { id: "man", title: "man", hint: "open hand, thumb taps the forehead, then the chest." },
  { id: "woman", title: "woman", hint: "open hand, thumb taps the chin, then the chest." },
  { id: "brother", title: "brother", hint: "'l' hand from the forehead lands on your other 'l' hand." },
  { id: "sister", title: "sister", hint: "'l' hand from the chin lands on your other 'l' hand." },
  { id: "grandma", title: "grandma", hint: "open hand, thumb at the chin, bounces forward twice." },
  { id: "grandpa", title: "grandpa", hint: "open hand, thumb at the forehead, bounces forward twice." },
  { id: "teacher", title: "teacher", hint: "pinched hands at the temples move forward, then flat hands slide down your sides." },
  { id: "me", title: "me", hint: "index finger points to your own chest." },
  { id: "you", title: "you", hint: "index finger points at the person you're talking to." },
  { id: "we", title: "we", hint: "index taps one shoulder, arcs across and taps the other." },
  { id: "who", title: "who", hint: "thumb rests on the chin while the bent index wiggles." },
  { id: "what", title: "what", hint: "both hands open, palms up, a small shake side to side." },
  { id: "when", title: "when", hint: "index circles once and lands on the tip of your other index." },
  { id: "why", title: "why", hint: "fingers touch the forehead and pull away into a 'y'." },
  { id: "how", title: "how", hint: "bent hands back to back, roll forward and open up." },
  { id: "excited", title: "excited", hint: "middle fingers brush up the chest, one after the other." },
  { id: "proud", title: "proud", hint: "thumb of a fist slides up the middle of the chest." },
  { id: "sick", title: "sick", hint: "middle finger touches the forehead, the other touches the tummy." },
  { id: "bored", title: "bored", hint: "index finger at the side of the nose, twists slowly." },
  { id: "nervous", title: "nervous", hint: "loose open hands tremble in front of you." },
  { id: "calm", title: "calm", hint: "flat hands, palms down, press slowly toward the floor." },
  { id: "surprised", title: "surprised", hint: "thumb and index pinched at the eyes flick open." },
  { id: "milk", title: "milk", hint: "a fist squeezes open and closed, like milking." },
  { id: "apple", title: "apple", hint: "knuckle of the bent index twists on the cheek." },
  { id: "cookie", title: "cookie", hint: "claw hand twists on your flat palm like a cookie cutter." },
  { id: "pizza", title: "pizza", hint: "bent 'v' hand draws a 'z' in front of the mouth." },
  { id: "juice", title: "juice", hint: "pinky draws a little 'j' beside the mouth." },
  { id: "bread", title: "bread", hint: "flat hand slices down the back of your other hand." },
  { id: "candy", title: "candy", hint: "index finger twists into the cheek." },
  { id: "red", title: "red", hint: "index finger brushes down across the lips." },
  { id: "blue", title: "blue", hint: "'b' hand gives a little shake from side to side." },
  { id: "green", title: "green", hint: "'g' hand gives a little shake." },
  { id: "yellow", title: "yellow", hint: "'y' hand twists back and forth." },
  { id: "purple", title: "purple", hint: "'p' hand gives a little shake." },
  { id: "color_orange", title: "orange", hint: "fist in front of the chin squeezes, like juicing an orange." },
  { id: "black", title: "black", hint: "index finger slides across the forehead." },
  { id: "white", title: "white", hint: "open hand on the chest pulls away and closes." },
  { id: "pink", title: "pink", hint: "'p' hand's middle finger brushes down the lips." },
  { id: "brown", title: "brown", hint: "'b' hand slides down the cheek." },
  { id: "learn", title: "learn", hint: "pick something up off your palm and place it on your forehead." },
  { id: "work", title: "work", hint: "fist taps twice on the back of your other fist." },
  { id: "know", title: "know", hint: "fingertips of a flat hand tap the forehead." },
  { id: "think", title: "think", hint: "index finger taps the forehead." },
  { id: "understand", title: "understand", hint: "fist at the forehead flicks the index finger up." },
  { id: "see", title: "see", hint: "'v' hand moves forward from your eyes." },
  { id: "sign", title: "sign", hint: "index fingers circle around each other, moving forward." },
  { id: "read", title: "read", hint: "'v' hand scans down your flat palm, like eyes on a page." },
  { id: "write", title: "write", hint: "pinched fingers scribble across your other palm." },
  { id: "walk", title: "walk", hint: "flat hands, palms down, step forward one after the other." },
  { id: "run", title: "run", hint: "'l' hands hook together and dash forward." },
  { id: "give", title: "give", hint: "pinched hands move forward and open, handing something over." },
  { id: "make", title: "make", hint: "stacked fists twist against each other." },
  { id: "need", title: "need", hint: "hooked index bends down firmly, twice." },
  { id: "store", title: "store", hint: "pinched hands swing forward twice from the wrists." },
  { id: "hospital", title: "hospital", hint: "two fingers draw a little cross on your upper arm." },
  { id: "park", title: "park", hint: "'p' hand draws a small circle." },
  { id: "library", title: "library", hint: "'l' hand draws a small circle." },
  { id: "restaurant", title: "restaurant", hint: "'r' hand taps one side of the mouth, then the other." },
  { id: "tomorrow", title: "tomorrow", hint: "thumb on the cheek moves forward, into the future." },
  { id: "yesterday", title: "yesterday", hint: "thumb at the cheek moves back toward the ear." },
  { id: "week", title: "week", hint: "index finger slides across your flat palm." },
  { id: "later", title: "later", hint: "'l' hand on the palm tips forward like a clock hand." },
  { id: "afternoon", title: "afternoon", hint: "flat forearm tips down, resting on your other arm." },
  { id: "bird", title: "bird", hint: "index and thumb open and close at the mouth like a beak." },
  { id: "horse", title: "horse", hint: "thumb at the temple, two fingers flap like an ear." },
  { id: "cow", title: "cow", hint: "'y' hand, thumb at the temple, twists like a horn." },
  { id: "bear", title: "bear", hint: "arms crossed, claw hands scratch the chest." },
  { id: "rabbit", title: "rabbit", hint: "two fingers at the head flick back like long ears." },
  { id: "monkey", title: "monkey", hint: "claw hands scratch up the sides of the body." },
  { id: "elephant", title: "elephant", hint: "flat hand traces a long trunk down from the nose." },
  { id: "snow", title: "snow", hint: "open hands flutter down slowly, fingers wiggling." },
  { id: "wind", title: "wind", hint: "open hands sway side to side, like a breeze." },
  { id: "tree", title: "tree", hint: "forearm up, open hand twists like branches in the wind." },
  { id: "flower", title: "flower", hint: "pinched fingers touch one side of the nose, then the other." },
  { id: "welcome", title: "you're welcome", hint: "flat hand sweeps in toward your body, inviting." },
  { id: "excuse_me", title: "excuse me", hint: "fingertips brush forward across your other palm." },
  { id: "nice_to_meet", title: "nice to meet you", hint: "flat hand slides across your palm, then index fingers meet." },
  { id: "phone", title: "phone", hint: "'y' hand held up at the ear." },
  { id: "computer", title: "computer", hint: "'c' hand circles up the back of your forearm." },
  { id: "shoes", title: "shoes", hint: "fists tap together twice at the sides." },
  { id: "clothes", title: "clothes", hint: "open hands brush down the chest twice." },
  { id: "careful", title: "careful", hint: "'k' hands, one on the other, tap together twice." },
  { id: "police", title: "police", hint: "'c' hand taps the chest where a badge would be." },
  { id: "fire", title: "fire", hint: "open hands flicker upward, fingers wiggling like flames." },
  { id: "lost", title: "lost", hint: "pinched hands drop down and open, something slipped away." },
  { id: "call", title: "call", hint: "'y' hand at the ear moves outward, making a call." },
];

export type AlphabetEntry = {
  id: LetterGestureId;
  letter: string;
  hint: string;
  shape: string;
  words: string[];
};

export const ALPHABET_LIST: AlphabetEntry[] = [
  { id: "letter_a", letter: "a", shape: "closed fist, thumb resting along the side.",                hint: "make a fist, then rest the thumb against the side of the index, flat, not tucked.",            words: ["ant", "apple", "arm", "ask"] },
  { id: "letter_b", letter: "b", shape: "four fingers up flat, thumb folded across the palm.",        hint: "fingers straight up and pressed together; thumb crosses the palm to meet the pinky base.",       words: ["bee", "bird", "book", "bread"] },
  { id: "letter_c", letter: "c", shape: "fingers and thumb curved like the letter c.",                hint: "shape a relaxed c, fingers curl as a unit, thumb mirrors them on the other side.",             words: ["cat", "car", "cup", "cake"] },
  { id: "letter_d", letter: "d", shape: "index up; thumb meets the curled middle/ring/pinky tips.",   hint: "index finger straight; the other three curl down so their tips touch the thumb pad.",           words: ["dog", "duck", "dad", "drum"] },
  { id: "letter_e", letter: "e", shape: "all fingers curled down to meet the thumb in front.",        hint: "fingers fold flat at the second knuckle; thumb tucks horizontally across the fingertips.",      words: ["egg", "ear", "eat", "eye"] },
  { id: "letter_f", letter: "f", shape: "thumb and index pinch; middle, ring, pinky stay extended.",  hint: "make an 'ok' with thumb and index; keep the other three fingers tall and apart.",              words: ["fish", "fox", "fan", "frog"] },
  { id: "letter_g", letter: "g", shape: "thumb and index extended sideways, pointing forward.",       hint: "fist on its side; thumb and index extend out parallel like a tiny pointing pistol.",            words: ["go", "girl", "gum", "gate"] },
  { id: "letter_h", letter: "h", shape: "index and middle extended together, pointing sideways.",     hint: "two fingers stacked, pointing sideways; the other two and thumb stay folded down.",             words: ["hat", "hi", "hop", "horse"] },
  { id: "letter_i", letter: "i", shape: "pinky up, all other fingers folded with thumb across.",      hint: "make a fist and lift just the pinky, keep the wrist still.",                                     words: ["ice", "ink", "in", "iron"] },
  { id: "letter_j", letter: "j", shape: "i-hand drawing a small 'j' in the air.",                     hint: "start in 'i'; trace the hook of a j, pinky leads the curve.",                                    words: ["jam", "jet", "joy", "jump"] },
  { id: "letter_k", letter: "k", shape: "index up, middle out, thumb between them.",                  hint: "v-shape with index up and middle angled forward; thumb rests in the v's gap.",                   words: ["key", "kid", "king", "kite"] },
  { id: "letter_l", letter: "l", shape: "index up and thumb out, a clean 90° angle.",                hint: "thumb out sideways, index straight up; the other three fingers curl in tight.",                  words: ["lion", "leaf", "log", "love"] },
  { id: "letter_m", letter: "m", shape: "thumb tucked under the first three fingers.",                hint: "fold the first three fingers down over the thumb; pinky stays curled to the side.",              words: ["mom", "milk", "moon", "mug"] },
  { id: "letter_n", letter: "n", shape: "thumb tucked under the first two fingers.",                  hint: "fold index and middle over the thumb; ring and pinky stay curled tight.",                        words: ["net", "nut", "no", "nest"] },
  { id: "letter_o", letter: "o", shape: "fingers curve to meet the thumb, round and closed.",        hint: "all fingertips touch the thumb pad to form a round o; relaxed, not pinched.",                    words: ["ox", "owl", "oat", "open"] },
  { id: "letter_p", letter: "p", shape: "k-hand rotated so the index points downward.",               hint: "make 'k', then tip the whole hand forward so the index aims at the floor.",                       words: ["pig", "pen", "pop", "pear"] },
  { id: "letter_q", letter: "q", shape: "g-hand rotated so the fingers point downward.",              hint: "make 'g', then tip your knuckles forward so thumb and index point at the floor.",                 words: ["quiet", "quack", "queen", "quill"] },
  { id: "letter_r", letter: "r", shape: "index and middle crossed, others folded.",                   hint: "twist the index over the middle; the other fingers curl with thumb across.",                     words: ["rain", "red", "run", "rabbit"] },
  { id: "letter_s", letter: "s", shape: "closed fist with the thumb wrapped over the front.",         hint: "tight fist; thumb crosses in front of the fingers, not on the side.",                            words: ["sun", "snow", "sky", "song"] },
  { id: "letter_t", letter: "t", shape: "thumb peeking between index and middle.",                    hint: "fold all four fingers; let the thumb tip pop up between index and middle knuckles.",              words: ["tea", "top", "toy", "tent"] },
  { id: "letter_u", letter: "u", shape: "index and middle up together, others curled.",               hint: "two fingers straight up and touching; ring and pinky curl over the thumb.",                       words: ["up", "us", "use", "uncle"] },
  { id: "letter_v", letter: "v", shape: "index and middle up, spread into a v.",                      hint: "index and middle straight up but split apart; thumb crosses the curled ring and pinky.",          words: ["van", "vet", "view", "vase"] },
  { id: "letter_w", letter: "w", shape: "index, middle, and ring up, three-finger w.",               hint: "three fingers up like a fan; thumb pins the pinky down across the palm.",                         words: ["water", "wind", "web", "wagon"] },
  { id: "letter_x", letter: "x", shape: "index curled into a hook, like a small candy cane.",        hint: "fist with the index out and bent at the middle knuckle; the other fingers stay tight.",          words: ["box", "fox", "ox", "wax"] },
  { id: "letter_y", letter: "y", shape: "thumb and pinky out, middle three folded down.",            hint: "extend thumb and pinky; index, middle, and ring fold to the palm, the 'hang loose' shape.",     words: ["yes", "you", "yak", "yard"] },
  { id: "letter_z", letter: "z", shape: "index extended, drawing a 'z' in the air.",                  hint: "point with the index and trace a clean z, three quick strokes, fingers stay tight.",            words: ["zip", "zoo", "zero", "zebra"] },
];

export const ALPHABET_BY_ID: Record<LetterGestureId, AlphabetEntry> = ALPHABET_LIST.reduce(
  (acc, entry) => {
    acc[entry.id] = entry;
    return acc;
  },
  {} as Record<LetterGestureId, AlphabetEntry>,
);

export function letterToGestureId(letter: string): LetterGestureId | null {
  const ch = letter.toLowerCase();
  if (ch.length !== 1 || ch < "a" || ch > "z") return null;
  return `letter_${ch}` as LetterGestureId;
}

export function spellWord(word: string): LetterGestureId[] {
  const out: LetterGestureId[] = [];
  for (const ch of word) {
    const id = letterToGestureId(ch);
    if (id) out.push(id);
  }
  return out;
}

export const NUMBER_LIST: { id: NumberGestureId; digit: string; hint: string }[] = [
  { id: "num_0", digit: "0", hint: "fingers curve to meet the thumb in a round 'o'." },
  { id: "num_1", digit: "1", hint: "index finger straight up, palm facing you." },
  { id: "num_2", digit: "2", hint: "index and middle up and apart, palm facing you." },
  { id: "num_3", digit: "3", hint: "thumb, index and middle out." },
  { id: "num_4", digit: "4", hint: "four fingers up and apart, thumb tucked in." },
  { id: "num_5", digit: "5", hint: "all five fingers spread wide." },
  { id: "num_6", digit: "6", hint: "thumb touches the pinky, three fingers up." },
  { id: "num_7", digit: "7", hint: "thumb touches the ring finger, the others up." },
  { id: "num_8", digit: "8", hint: "thumb touches the middle finger, the others up." },
  { id: "num_9", digit: "9", hint: "thumb touches the index finger, the others up." },
  { id: "num_10", digit: "10", hint: "thumbs up from a fist, with a little shake." },
];

/** where the newer words sit in the practice picker */
export const WORD_CATEGORY: Partial<Record<WordGestureId, string>> = {
  boy: "people",
  girl: "people",
  man: "people",
  woman: "people",
  brother: "people",
  sister: "people",
  grandma: "people",
  grandpa: "people",
  teacher: "people",
  me: "people",
  you: "people",
  we: "people",
  who: "questions",
  what: "questions",
  when: "questions",
  why: "questions",
  how: "questions",
  excited: "feelings",
  proud: "feelings",
  sick: "feelings",
  bored: "feelings",
  nervous: "feelings",
  calm: "feelings",
  surprised: "feelings",
  milk: "food",
  apple: "food",
  cookie: "food",
  pizza: "food",
  juice: "food",
  bread: "food",
  candy: "food",
  red: "colours",
  blue: "colours",
  green: "colours",
  yellow: "colours",
  purple: "colours",
  color_orange: "colours",
  black: "colours",
  white: "colours",
  pink: "colours",
  brown: "colours",
  learn: "doing",
  work: "doing",
  know: "doing",
  think: "doing",
  understand: "doing",
  see: "doing",
  sign: "doing",
  read: "doing",
  write: "doing",
  walk: "doing",
  run: "doing",
  give: "doing",
  make: "doing",
  need: "doing",
  store: "places",
  hospital: "places",
  park: "places",
  library: "places",
  restaurant: "places",
  tomorrow: "time",
  yesterday: "time",
  week: "time",
  later: "time",
  afternoon: "time",
  bird: "nature",
  horse: "nature",
  cow: "nature",
  bear: "nature",
  rabbit: "nature",
  monkey: "nature",
  elephant: "nature",
  snow: "nature",
  wind: "nature",
  tree: "nature",
  flower: "nature",
  welcome: "greetings",
  excuse_me: "greetings",
  nice_to_meet: "greetings",
  phone: "things",
  computer: "things",
  shoes: "things",
  clothes: "things",
  careful: "needs",
  police: "needs",
  fire: "needs",
  lost: "needs",
  call: "needs",
};
