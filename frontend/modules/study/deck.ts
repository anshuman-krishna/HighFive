import {
  ALPHABET_LIST,
  GESTURE_LIST,
  NUMBER_LIST,
  type NumberGestureId,
  type GestureId,
  type LetterGestureId,
  type WordGestureId,
} from "@/modules/mirror/gestures";

export type StudyDeckId =
  | "basics"
  | "needs"
  | "feelings"
  | "people"
  | "things"
  | "alphabet"
  | "conversation"
  | "mealtime"
  | "school-day"
  | "big-feelings"
  | "family-home"
  | "getting-around"
  | "answers"
  | "weather-play"
  | "time-and-day"
  | "animals-nature"
  | "actions"
  | "opposites"
  | "alphabet-a-m"
  | "alphabet-n-z"
  | "vowels"
  | "word-review"
  | "everything"
  | "numbers"
  | "colours"
  | "questions"
  | "people-around"
  | "doing-words"
  | "food-and-drink"
  | "out-and-about"
  | "zoo-and-sky"
  | "safety";

export type StudyCardKind = "word" | "letter" | "number";

export type StudyCardData = {
  id: GestureId;
  term: string;
  symbol: string;
  clue: string;
  deck: StudyDeckId;
  kind: StudyCardKind;
};

export type StudyDeck = {
  id: StudyDeckId;
  title: string;
  blurb: string;
  accent: string;
  cards: StudyCardData[];
};

const WORD_SYMBOLS: Record<WordGestureId, string> = {
  boy: "👦",
  girl: "👧",
  man: "👨‍🦱",
  woman: "👩‍🦰",
  brother: "🧒",
  sister: "👧🏽",
  grandma: "👵",
  grandpa: "👴",
  teacher: "🧑‍🏫",
  me: "🙋",
  you: "🫵",
  we: "👥",
  who: "🕵️",
  what: "🤷",
  when: "🕰️",
  why: "🤔",
  how: "🛠️",
  excited: "🤩",
  proud: "🦁",
  sick: "🤒",
  bored: "🥱",
  nervous: "😬",
  calm: "😌",
  surprised: "😮",
  milk: "🥛",
  apple: "🍏",
  cookie: "🍪",
  pizza: "🍕",
  juice: "🧃",
  bread: "🍞",
  candy: "🍬",
  red: "🟥",
  blue: "🟦",
  green: "🟩",
  yellow: "🟨",
  purple: "🟪",
  color_orange: "🟧",
  black: "⬛",
  white: "⬜",
  pink: "🌸",
  brown: "🟫",
  learn: "🧠",
  work: "💼",
  know: "💡",
  think: "💭",
  understand: "👌",
  see: "👀",
  sign: "🤟",
  read: "📚",
  write: "✏️",
  walk: "🚶",
  run: "🏃‍♀️",
  give: "🎁",
  make: "🔨",
  need: "📌",
  store: "🛒",
  hospital: "🏥",
  park: "🌳",
  library: "🏛️",
  restaurant: "🍝",
  tomorrow: "➡️",
  yesterday: "⬅️",
  week: "📅",
  later: "⏰",
  afternoon: "🌤️",
  bird: "🐦",
  horse: "🐴",
  cow: "🐮",
  bear: "🐻",
  rabbit: "🐰",
  monkey: "🐵",
  elephant: "🐘",
  snow: "☃️",
  wind: "🌬️",
  tree: "🌲",
  flower: "🌷",
  welcome: "🤗",
  excuse_me: "🙇",
  nice_to_meet: "🤝🏽",
  phone: "📱",
  computer: "💻",
  shoes: "👟",
  clothes: "👕",
  careful: "⚠️",
  police: "👮",
  fire: "🧯",
  lost: "🧭",
  call: "☎️",
  hello: "👋",
  thank_you: "💛",
  please: "🙏",
  sorry: "😔",
  yes: "✅",
  no: "❌",
  wait: "⏳",
  more: "➕",
  finished: "🏁",
  water: "💧",
  food: "🍎",
  drink: "🥤",
  eat: "🍽️",
  bathroom: "🚻",
  sleep: "🛌",
  tired: "😴",
  pain: "🤕",
  help: "🆘",
  stop: "✋",
  friend: "🤝",
  family: "👨‍👩‍👧",
  doctor: "🩺",
  school: "🏫",
  home: "🏠",
  play: "🎈",
  come: "👣",
  go: "🏃",
  happy: "😊",
  sad: "😢",
  angry: "😠",
  scared: "😨",
  love: "❤️",
  good: "👍",
  bad: "👎",
  want: "🤲",
  like: "💖",
  mom: "👩",
  dad: "👨",
  baby: "👶",
  book: "📖",
  ball: "⚽",
  music: "🎵",
  hot: "🔥",
  cold: "❄️",
  where: "❓",
  name: "🏷️",
  again: "🔁",
  now: "⏱️",
  today: "📅",
  night: "🌙",
  morning: "🌅",
  dog: "🐶",
  cat: "🐱",
  fish: "🐟",
  sun: "☀️",
  rain: "🌧️",
  car: "🚗",
  open: "🔓",
  big: "🐘",
  small: "🐭",
};

const WORD_INFO = new Map(GESTURE_LIST.map((g) => [g.id, g]));
const ALPHABET_BY_ENTRY = new Map(ALPHABET_LIST.map((e) => [e.id, e]));
const LETTER_IDS = new Set<GestureId>(ALPHABET_LIST.map((e) => e.id));

function wordCard(id: WordGestureId, deck: StudyDeckId): StudyCardData {
  const info = WORD_INFO.get(id);
  return {
    id,
    term: info?.title ?? id,
    symbol: WORD_SYMBOLS[id],
    clue: info?.hint ?? "",
    deck,
    kind: "word",
  };
}

function letterCard(id: LetterGestureId, deck: StudyDeckId): StudyCardData {
  const entry = ALPHABET_BY_ENTRY.get(id);
  return {
    id,
    term: entry?.letter ?? id,
    symbol: (entry?.letter ?? id).toUpperCase(),
    clue: entry?.shape ?? "",
    deck,
    kind: "letter",
  };
}

function numberCard(id: NumberGestureId, deck: StudyDeckId): StudyCardData {
  const entry = NUMBER_LIST.find((n) => n.id === id);
  return { id, term: entry?.digit ?? id, symbol: entry?.digit ?? "#", clue: entry?.hint ?? "", deck, kind: "number" };
}

function cardsFor(ids: readonly GestureId[], deck: StudyDeckId): StudyCardData[] {
  return ids.map((id) =>
    LETTER_IDS.has(id)
      ? letterCard(id as LetterGestureId, deck)
      : id.startsWith("num_")
        ? numberCard(id as NumberGestureId, deck)
        : wordCard(id as WordGestureId, deck),
  );
}

const ALL_WORDS = Object.keys(WORD_SYMBOLS) as WordGestureId[];
const ALL_LETTERS = ALPHABET_LIST.map((e) => e.id);

const THEMES: { id: StudyDeckId; title: string; blurb: string; accent: string; ids: WordGestureId[] }[] = [
  {
    id: "colours",
    title: "colours",
    blurb: "red, blue, green and the rest of the box of crayons.",
    accent: "bg-accent-sun",
    ids: ["red", "blue", "green", "yellow", "purple", "color_orange", "pink", "brown", "black", "white"],
  },
  {
    id: "questions",
    title: "question words",
    blurb: "who, what, when, where, why and how. ask anything.",
    accent: "bg-accent-lilac",
    ids: ["who", "what", "when", "where", "why", "how"],
  },
  {
    id: "people-around",
    title: "people around you",
    blurb: "brothers, sisters, grandparents, teachers, and you and me.",
    accent: "bg-accent-peach",
    ids: ["me", "you", "we", "boy", "girl", "man", "woman", "brother", "sister", "grandma", "grandpa", "teacher"],
  },
  {
    id: "doing-words",
    title: "doing words",
    blurb: "learn, think, read, write, walk, run. the verbs you'll use every day.",
    accent: "bg-accent-mint",
    ids: ["learn", "work", "know", "think", "understand", "see", "sign", "read", "write", "walk", "run", "give", "make", "need"],
  },
  {
    id: "food-and-drink",
    title: "food and drink",
    blurb: "milk, apples, cookies and pizza. snack time, in sign.",
    accent: "bg-accent-peach",
    ids: ["milk", "apple", "cookie", "pizza", "juice", "bread", "candy", "water", "eat", "drink"],
  },
  {
    id: "out-and-about",
    title: "out and about",
    blurb: "the store, the park, the library, and when you're going.",
    accent: "bg-brand-100",
    ids: ["store", "hospital", "park", "library", "restaurant", "tomorrow", "yesterday", "week", "later", "afternoon"],
  },
  {
    id: "zoo-and-sky",
    title: "zoo, trees and sky",
    blurb: "birds, bears, elephants, snow and wind.",
    accent: "bg-accent-mint",
    ids: ["bird", "horse", "cow", "bear", "rabbit", "monkey", "elephant", "snow", "wind", "tree", "flower"],
  },
  {
    id: "safety",
    title: "staying safe",
    blurb: "careful, help, police, fire, lost. the signs you hope you never need.",
    accent: "bg-accent-sun",
    ids: ["careful", "help", "police", "fire", "lost", "call", "pain", "sick", "stop"],
  },
  {
    id: "basics",
    title: "everyday basics",
    blurb: "greetings, manners, and the little words that carry a conversation.",
    accent: "bg-accent-mint",
    ids: ["hello", "thank_you", "please", "sorry", "yes", "no", "wait", "more", "finished"],
  },
  {
    id: "needs",
    title: "needs and safety",
    blurb: "asking for water, food, rest, or help. the signs that matter most.",
    accent: "bg-accent-peach",
    ids: ["water", "food", "drink", "eat", "bathroom", "sleep", "tired", "pain", "help", "stop"],
  },
  {
    id: "feelings",
    title: "feelings and answers",
    blurb: "happy, sad, scared, love. the signs that say what is going on inside.",
    accent: "bg-accent-sun",
    ids: ["happy", "sad", "angry", "scared", "love", "good", "bad", "want", "like"],
  },
  {
    id: "people",
    title: "people and places",
    blurb: "family, friends, school, home, and getting around.",
    accent: "bg-accent-lilac",
    ids: ["friend", "family", "mom", "dad", "baby", "doctor", "school", "home", "play", "come", "go"],
  },
  {
    id: "things",
    title: "the world around you",
    blurb: "books, balls, music, the weather, and asking where things are.",
    accent: "bg-brand-100",
    ids: ["book", "ball", "music", "hot", "cold", "where"],
  },
  {
    id: "conversation",
    title: "quick conversation",
    blurb: "the starter set: enough signs to say hi, ask, answer, and wrap up.",
    accent: "bg-accent-mint",
    ids: ["hello", "please", "thank_you", "sorry", "yes", "no", "good", "want", "like", "more", "wait", "finished"],
  },
  {
    id: "mealtime",
    title: "at the table",
    blurb: "food, drink, more, finished. everything you need around a meal.",
    accent: "bg-accent-peach",
    ids: ["food", "eat", "drink", "water", "more", "finished", "please", "thank_you", "hot", "cold"],
  },
  {
    id: "school-day",
    title: "a day at school",
    blurb: "friends, books, play, and asking for help when you need it.",
    accent: "bg-brand-100",
    ids: ["school", "friend", "book", "play", "help", "wait", "good", "finished", "home", "music"],
  },
  {
    id: "big-feelings",
    title: "big feelings",
    blurb: "name what is going on inside, from happy to scared to worn out.",
    accent: "bg-accent-sun",
    ids: ["happy", "sad", "angry", "scared", "love", "tired", "pain", "good", "bad"],
  },
  {
    id: "family-home",
    title: "family and home",
    blurb: "the people closest to you and the place you share.",
    accent: "bg-accent-lilac",
    ids: ["mom", "dad", "baby", "family", "home", "friend", "love"],
  },
  {
    id: "getting-around",
    title: "getting around",
    blurb: "come, go, where, stop. moving through the day and finding your way.",
    accent: "bg-brand-400",
    ids: ["come", "go", "where", "home", "school", "stop", "wait", "bathroom"],
  },
  {
    id: "answers",
    title: "yes, no, and answers",
    blurb: "the quick replies: yes, no, good, bad, more, stop, and asking where.",
    accent: "bg-accent-mint",
    ids: ["yes", "no", "good", "bad", "want", "like", "more", "stop", "wait", "where", "help"],
  },
  {
    id: "weather-play",
    title: "weather and play",
    blurb: "hot, cold, music, and the things that make a day fun.",
    accent: "bg-accent-peach",
    ids: ["hot", "cold", "music", "ball", "book", "play", "where"],
  },
  {
    id: "time-and-day",
    title: "time and the day",
    blurb: "now, today, morning, night. talking about when things happen.",
    accent: "bg-accent-lilac",
    ids: ["now", "today", "morning", "night", "again", "wait", "finished"],
  },
  {
    id: "animals-nature",
    title: "animals and nature",
    blurb: "dog, cat, fish, sun, rain. the living world and the weather.",
    accent: "bg-accent-mint",
    ids: ["dog", "cat", "fish", "sun", "rain", "water", "hot", "cold"],
  },
  {
    id: "actions",
    title: "actions and verbs",
    blurb: "open, come, go, stop. the doing-words that move a sentence along.",
    accent: "bg-brand-400",
    ids: ["open", "come", "go", "stop", "want", "more", "help", "play"],
  },
  {
    id: "opposites",
    title: "opposites",
    blurb: "big and small, hot and cold, good and bad. learn them in pairs.",
    accent: "bg-accent-sun",
    ids: ["big", "small", "hot", "cold", "good", "bad", "happy", "sad", "yes", "no"],
  },
];

const VOWEL_LETTERS = new Set(["a", "e", "i", "o", "u"]);

export const STUDY_DECKS: StudyDeck[] = [
  ...THEMES.map((t) => ({
    id: t.id,
    title: t.title,
    blurb: t.blurb,
    accent: t.accent,
    cards: cardsFor(t.ids, t.id),
  })),
  {
    id: "alphabet",
    title: "the alphabet",
    blurb: "all 26 fingerspelling letters, one card each.",
    accent: "bg-brand-400",
    cards: cardsFor(ALL_LETTERS, "alphabet"),
  },
  {
    id: "alphabet-a-m",
    title: "alphabet a to m",
    blurb: "the first half of the fingerspelling alphabet, a smaller set to start.",
    accent: "bg-brand-100",
    cards: cardsFor(ALL_LETTERS.slice(0, 13), "alphabet-a-m"),
  },
  {
    id: "alphabet-n-z",
    title: "alphabet n to z",
    blurb: "the back half of the alphabet, from n all the way to z.",
    accent: "bg-accent-lilac",
    cards: cardsFor(ALL_LETTERS.slice(13), "alphabet-n-z"),
  },
  {
    id: "vowels",
    title: "the five vowels",
    blurb: "a, e, i, o, u. the letters you reach for in almost every word.",
    accent: "bg-accent-sun",
    cards: cardsFor(
      ALPHABET_LIST.filter((e) => VOWEL_LETTERS.has(e.letter)).map((e) => e.id),
      "vowels",
    ),
  },
  {
    id: "word-review",
    title: "all words review",
    blurb: "every word sign in the library pooled into one big review deck.",
    accent: "bg-accent-mint",
    cards: cardsFor(ALL_WORDS, "word-review"),
  },
  {
    id: "numbers",
    title: "counting 0 to 10",
    blurb: "every number from zero to ten, one hand each.",
    accent: "bg-accent-lilac",
    cards: cardsFor(NUMBER_LIST.map((n) => n.id), "numbers"),
  },
  {
    id: "everything",
    title: "the whole library",
    blurb: "words and letters together, every card there is. the full workout.",
    accent: "bg-brand-500",
    cards: cardsFor([...ALL_WORDS, ...ALL_LETTERS, ...NUMBER_LIST.map((n) => n.id)], "everything"),
  },
];

export const STUDY_DECK_BY_ID: Record<StudyDeckId, StudyDeck> = STUDY_DECKS.reduce(
  (acc, deck) => {
    acc[deck.id] = deck;
    return acc;
  },
  {} as Record<StudyDeckId, StudyDeck>,
);

export function isStudyDeckId(value: string): value is StudyDeckId {
  return value in STUDY_DECK_BY_ID;
}
