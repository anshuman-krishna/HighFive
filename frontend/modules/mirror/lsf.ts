// langue des signes française. the same ideas as the asl catalogue (so
// lessons, stars and progress carry across), with french names, lsf
// descriptions and, where lsf uses a different hand, its own shape.
//
// lsf here is in beta: everything below still needs a check by deaf lsf
// signers. where we're unsure of the movement, the description sticks to
// the hand shape, which is what the camera actually checks.

import { buildShape as b, type GestureId, type LetterGestureId, type NumberGestureId, type WordGestureId } from "./gestures";
import type { Landmark } from "./landmarks";

type Entry = { title: string; hint?: string; shape?: readonly Landmark[] };

const E = "ext" as const;
const H = "half" as const;
const F = "fold" as const;
const T = "tip_in" as const;
const B = "bent_tip" as const;

export const LSF_WORDS: Record<WordGestureId, Entry> = {
  hello: { title: "bonjour", hint: "flat hand, fingers together, starts at the forehead and moves out, like a friendly salute.", shape: b("across", [E, E, E, E], -0.05) },
  thank_you: { title: "merci", hint: "fingertips of a flat hand touch the chin, then move forward and down toward the person." },
  please: { title: "s'il te plaît", hint: "flat hand at the chin moves forward with a small nod.", shape: b("across", [E, E, E, E], 0.05) },
  sorry: { title: "pardon", hint: "flat hand on the chest makes a small circle." , shape: b("inline", [E, E, E, E], 0.12) },
  water: { title: "eau", hint: "index finger taps the side of the chin.", shape: b("across", [E, F, F, F], 0.02) },
  food: { title: "nourriture", hint: "fingertips pinched together tap toward the mouth." },
  help: { title: "aider", hint: "flat hand pushes up under your other fist, giving it a lift." },
  stop: { title: "stop", hint: "flat hand chops down onto your other open palm." },
  yes: { title: "oui", hint: "closed fist nods up and down, like a head saying yes." },
  no: { title: "non", hint: "index finger up, wags from side to side.", shape: b("across", [E, F, F, F], 0.28) },
  bathroom: { title: "toilettes", hint: "two fingers make a 'w' and a 'c' close to the chest." },
  pain: { title: "douleur", hint: "open hand twists in front of where it hurts." },
  tired: { title: "fatigué", hint: "bent hands at the chest drop down, shoulders sag." },
  play: { title: "jouer", hint: "'y' hands twist back and forth at the wrists." },
  sleep: { title: "dormir", hint: "flat hand at the cheek, head tilts as if onto a pillow.", shape: b("inline", [E, E, E, E], -0.18) },
  drink: { title: "boire", hint: "curved hand tips toward the mouth like a glass." },
  eat: { title: "manger", hint: "pinched fingertips tap the mouth a few times." },
  friend: { title: "ami", hint: "hands clasp together, like a handshake held close." },
  family: { title: "famille", hint: "'f' hands circle out and meet again." },
  doctor: { title: "médecin", hint: "two fingers tap the inside of the wrist, checking a pulse." },
  school: { title: "école", hint: "flat hands clap together twice." },
  home: { title: "maison", hint: "flat hands meet at the fingertips, making a roof.", shape: b("across", [E, E, E, E], 0.16) },
  wait: { title: "attendre", hint: "fingers drum on the back of your other hand." },
  come: { title: "venir", hint: "index finger beckons toward you." },
  go: { title: "aller", hint: "index finger points and moves away from you." },
  more: { title: "encore", hint: "pinched fingertips tap together twice." },
  finished: { title: "fini", hint: "open hands sweep outward, palms down." },
  happy: { title: "content", hint: "flat hands brush up the chest, light and quick." },
  sad: { title: "triste", hint: "fingertips trace down the cheeks like tears." },
  angry: { title: "en colère", hint: "claw hand in front of the face, tense." },
  scared: { title: "peur", hint: "claw hands shake in front of the chest." },
  love: { title: "aimer", hint: "flat hand rests over the heart.", shape: b("inline", [E, E, E, E], 0.22) },
  good: { title: "bien", hint: "thumb up from a fist.", shape: b("up", [F, F, F, F], 0.18) },
  bad: { title: "mal", hint: "flat hand at the chin flips away, palm down." },
  want: { title: "vouloir", hint: "claw hand pulls in toward the chest." },
  like: { title: "aimer bien", hint: "thumb and middle finger draw out from the chest." },
  mom: { title: "maman", hint: "fingertips of a flat hand brush the cheek twice." },
  dad: { title: "papa", hint: "bent fingers tap the chin, like a beard." },
  baby: { title: "bébé", hint: "arms cradle and rock side to side." },
  book: { title: "livre", hint: "flat palms together, then open like covers." },
  ball: { title: "ballon", hint: "curved hands hold an invisible ball." },
  music: { title: "musique", hint: "index fingers conduct gently in the air." },
  hot: { title: "chaud", hint: "flat hand wipes across the forehead." },
  cold: { title: "froid", hint: "fists shiver close to the body." },
  where: { title: "où", hint: "open hands, palms up, sweep out to the sides." },
  name: { title: "nom", hint: "two-finger hands cross and tap." },
  again: { title: "recommencer", hint: "curved hand turns over and lands on your palm." },
  now: { title: "maintenant", hint: "bent hands drop down together, once." },
  today: { title: "aujourd'hui", hint: "the 'maintenant' sign, then the hand points down." },
  night: { title: "nuit", hint: "flat hands cross in front of the face, closing the day." },
  morning: { title: "matin", hint: "flat hand rises from inside the elbow, the sun coming up." },
  dog: { title: "chien", hint: "flat hand pats the side of the leg." },
  cat: { title: "chat", hint: "pinched fingers pull out from the cheek, drawing whiskers." },
  fish: { title: "poisson", hint: "flat hand wiggles forward like a swimming fish." },
  sun: { title: "soleil", hint: "fingers open up and out from above the head, like rays." },
  rain: { title: "pluie", hint: "fingers flutter down in front of you." },
  car: { title: "voiture", hint: "fists hold and turn an invisible wheel." },
  open: { title: "ouvrir", hint: "flat hands swing apart like doors." },
  big: { title: "grand", hint: "open hands pull wide apart." },
  small: { title: "petit", hint: "flat hands come close together." },
  boy: { title: "garçon", hint: "index finger brushes the chin." },
  girl: { title: "fille", hint: "index finger traces down the cheek." },
  man: { title: "homme", hint: "hand at the chin draws down like a beard." },
  woman: { title: "femme", hint: "fingertips brush down the cheek." },
  brother: { title: "frère" },
  sister: { title: "sœur" },
  grandma: { title: "mamie" },
  grandpa: { title: "papy" },
  teacher: { title: "professeur", hint: "index fingers point forward from the temples, then the person sign." },
  me: { title: "moi", hint: "index finger points to your chest." },
  you: { title: "toi", hint: "index finger points at the other person." },
  we: { title: "nous", hint: "index finger draws a small circle that takes in you and the people around." },
  who: { title: "qui", hint: "index finger circles in front of the mouth." },
  what: { title: "quoi", hint: "open hands, palms up, shake gently." },
  when: { title: "quand" },
  why: { title: "pourquoi", hint: "index finger at the temple moves out with a questioning face." },
  how: { title: "comment", hint: "bent hands roll over each other." },
  excited: { title: "enthousiaste" },
  proud: { title: "fier", hint: "thumb of a fist slides up the chest." },
  sick: { title: "malade", hint: "flat hand on the forehead, then on the tummy." },
  bored: { title: "s'ennuyer", hint: "index finger taps the side of the nose." },
  nervous: { title: "nerveux" },
  calm: { title: "calme", hint: "flat hands, palms down, press slowly down." },
  surprised: { title: "surpris", hint: "fingers at the eyes spring open." },
  milk: { title: "lait", hint: "fists squeeze open and closed, milking." },
  apple: { title: "pomme" },
  cookie: { title: "biscuit" },
  pizza: { title: "pizza" },
  juice: { title: "jus" },
  bread: { title: "pain", hint: "flat hand slices across your other hand, like cutting a baguette." },
  candy: { title: "bonbon" },
  red: { title: "rouge", hint: "index finger brushes the lips." },
  blue: { title: "bleu" },
  green: { title: "vert" },
  yellow: { title: "jaune" },
  purple: { title: "violet" },
  color_orange: { title: "orange" },
  black: { title: "noir" },
  white: { title: "blanc" },
  pink: { title: "rose" },
  brown: { title: "marron" },
  learn: { title: "apprendre", hint: "pinched fingers carry something from the palm to the forehead." },
  work: { title: "travailler", hint: "flat hands chop against each other, twice." },
  know: { title: "savoir", hint: "fingertips tap the forehead." },
  think: { title: "penser", hint: "index finger turns at the temple." },
  understand: { title: "comprendre", hint: "flat hand at the forehead flips forward." },
  see: { title: "voir", hint: "two fingers move forward from the eyes." },
  sign: { title: "signer", hint: "hands circle alternately in front of you." },
  read: { title: "lire", hint: "two fingers scan down your flat palm." },
  write: { title: "écrire", hint: "pinched fingers write across your palm." },
  walk: { title: "marcher", hint: "two fingers walk forward, pointing down." },
  run: { title: "courir", hint: "arms pump like running." },
  give: { title: "donner", hint: "flat hand moves forward, palm up, offering." },
  make: { title: "faire" },
  need: { title: "avoir besoin" },
  store: { title: "magasin" },
  hospital: { title: "hôpital", hint: "fingers draw a cross on the upper arm." },
  park: { title: "parc" },
  library: { title: "bibliothèque" },
  restaurant: { title: "restaurant" },
  tomorrow: { title: "demain", hint: "index finger at the cheek moves forward." },
  yesterday: { title: "hier", hint: "thumb over the shoulder points back." },
  week: { title: "semaine" },
  later: { title: "plus tard", hint: "flat hand flicks forward from the side of the head." },
  afternoon: { title: "après-midi" },
  bird: { title: "oiseau", hint: "index and thumb open and close at the mouth, a beak." },
  horse: { title: "cheval" },
  cow: { title: "vache", hint: "'y' hands at the temples, horns." },
  bear: { title: "ours", hint: "claw hands scratch the chest." },
  rabbit: { title: "lapin", hint: "two fingers at the head flick like ears." },
  monkey: { title: "singe", hint: "claw hands scratch the sides." },
  elephant: { title: "éléphant", hint: "hand traces a trunk down from the nose." },
  snow: { title: "neige", hint: "fingers flutter down slowly." },
  wind: { title: "vent", hint: "open hands sway side to side." },
  tree: { title: "arbre", hint: "forearm up, fingers spread like branches." },
  flower: { title: "fleur", hint: "pinched fingers bloom open under the nose." },
  welcome: { title: "de rien" },
  excuse_me: { title: "excusez-moi" },
  nice_to_meet: { title: "enchanté" },
  phone: { title: "téléphone", hint: "'y' hand at the ear." },
  computer: { title: "ordinateur", hint: "fingers type in the air." },
  shoes: { title: "chaussures" },
  clothes: { title: "vêtements", hint: "flat hands brush down the chest." },
  careful: { title: "attention", hint: "index finger taps under the eye." },
  police: { title: "police" },
  fire: { title: "feu", hint: "fingers flicker upward like flames." },
  lost: { title: "perdu" },
  call: { title: "appeler", hint: "'y' hand at the ear moves out." },
};

// the french manual alphabet shares most hand shapes with the american one
// (they're family), so the shapes carry over; the practice words are french
export const LSF_LETTER_WORDS: Record<LetterGestureId, string[]> = {
  letter_a: ["ami", "arbre", "avion"], letter_b: ["bébé", "bleu", "bonbon"], letter_c: ["chat", "cœur", "café"],
  letter_d: ["dormir", "doux", "dans"], letter_e: ["eau", "école", "été"], letter_f: ["fleur", "feu", "fille"],
  letter_g: ["gâteau", "grand", "gant"], letter_h: ["hiver", "homme", "hier"], letter_i: ["île", "ici", "idée"],
  letter_j: ["jouer", "jaune", "jus"], letter_k: ["kiwi", "koala", "kayak"], letter_l: ["lait", "lune", "lapin"],
  letter_m: ["maman", "maison", "merci"], letter_n: ["nuit", "nez", "neige"], letter_o: ["oui", "ours", "œuf"],
  letter_p: ["papa", "pomme", "pain"], letter_q: ["qui", "quand", "quatre"], letter_r: ["rouge", "rire", "rue"],
  letter_s: ["soleil", "sœur", "sac"], letter_t: ["table", "toi", "train"], letter_u: ["un", "usine", "utile"],
  letter_v: ["vert", "vent", "vache"], letter_w: ["wagon", "web", "week-end"], letter_x: ["xylophone", "taxi", "boxe"],
  letter_y: ["yaourt", "yeux", "yoga"], letter_z: ["zèbre", "zoo", "zéro"],
};

// lsf counts from the thumb: one is a thumb, two adds the index, and so on
export const LSF_NUMBERS: Partial<Record<NumberGestureId, Entry>> = {
  num_1: { title: "1", hint: "thumb up, the other fingers closed.", shape: b("up", [F, F, F, F], 0.3) },
  num_2: { title: "2", hint: "thumb and index out.", shape: b("side", [E, F, F, F], 0.1) },
  num_3: { title: "3", hint: "thumb, index and middle out." },
  num_4: { title: "4", hint: "four fingers up, thumb tucked in." },
  num_5: { title: "5", hint: "the whole hand open." },
};

export const LSF_TWO_HAND_TITLES: Record<string, string> = {
  both_book: "livre", both_more: "encore", both_school: "école", both_help: "aider", both_friend: "ami",
  both_play: "jouer", both_finished: "fini", both_love: "aimer", both_big: "grand", both_open: "ouvrir",
  both_name: "nom", both_family: "famille", both_want: "vouloir", both_scared: "peur", both_rain: "pluie",
  both_cold: "froid", both_car: "voiture", both_again: "recommencer", both_doctor: "médecin", both_night: "nuit",
  both_baby: "bébé", both_ball: "ballon", both_now: "maintenant", both_house: "maison", both_work: "travailler",
  both_shoes: "chaussures", both_bread: "pain", both_cookie: "biscuit", both_read: "lire", both_write: "écrire",
  both_walk: "marcher", both_store: "magasin", both_snow: "neige", both_excited: "enthousiaste", both_week: "semaine",
  both_tree: "arbre", both_bear: "ours", both_nervous: "nerveux", both_sign: "signer",
};

// a plain description of a reference shape, for signs that have no
// written description yet. it says exactly what the camera checks.
const FINGER_NAMES = ["index", "middle", "ring", "pinky"] as const;

export function describeShape(points: readonly Landmark[]): string {
  // fingertip height against the knuckle says up, bent or folded
  const states = FINGER_NAMES.map((_, i) => {
    const knuckle = points[5 + i * 4];
    const tip = points[8 + i * 4];
    const lift = knuckle.y - tip.y;
    return lift > 0.6 ? "up" : lift > 0.25 ? "bent" : "folded";
  });
  const up = FINGER_NAMES.filter((_, i) => states[i] === "up");
  const bent = FINGER_NAMES.filter((_, i) => states[i] === "bent");
  const thumbTip = points[4];
  const thumbOut = thumbTip.x < -0.6;
  const thumbUp = !thumbOut && thumbTip.y < -0.85 && up.length === 0;
  const parts: string[] = [];
  if (up.length === 4) parts.push("all four fingers up");
  else if (up.length === 0 && bent.length === 0) parts.push("fingers folded into the palm");
  else if (up.length) parts.push(`${list(up)} up`);
  if (bent.length === 4) parts.push("all four fingers curved");
  else if (bent.length) parts.push(`${list(bent)} curved`);
  parts.push(thumbUp ? "thumb pointing up" : thumbOut ? "thumb out to the side" : "thumb tucked in");
  return `hand shape: ${parts.join(", ")}.`;
}

function list(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export type { GestureId };
