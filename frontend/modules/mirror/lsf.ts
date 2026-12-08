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
  hello: { title: "bonjour", hint: "main plate, doigts serrés : elle part du front et s'éloigne, comme un salut amical.", shape: b("across", [E, E, E, E], -0.05) },
  thank_you: { title: "merci", hint: "le bout des doigts d'une main plate touche le menton, puis avance et descend vers la personne." },
  please: { title: "s'il te plaît", hint: "main plate au menton, elle avance avec un petit hochement de tête.", shape: b("across", [E, E, E, E], 0.05) },
  sorry: { title: "pardon", hint: "main plate sur la poitrine, elle fait un petit cercle." , shape: b("inline", [E, E, E, E], 0.12) },
  water: { title: "eau", hint: "l'index tapote le côté du menton.", shape: b("across", [E, F, F, F], 0.02) },
  food: { title: "nourriture", hint: "le bout des doigts, réunis, tapote vers la bouche." },
  help: { title: "aider", hint: "la main plate pousse sous ton autre poing, pour le soulever." },
  stop: { title: "stop", hint: "la main plate tranche vers le bas sur ton autre paume ouverte." },
  yes: { title: "oui", hint: "le poing fermé hoche de haut en bas, comme une tête qui dit oui." },
  no: { title: "non", hint: "index levé, il remue de gauche à droite.", shape: b("across", [E, F, F, F], 0.28) },
  bathroom: { title: "toilettes", hint: "deux doigts tracent un « w » et un « c » près de la poitrine." },
  pain: { title: "douleur", hint: "la main ouverte tourne devant l'endroit qui fait mal." },
  tired: { title: "fatigué", hint: "mains pliées à la poitrine, elles retombent, les épaules s'affaissent." },
  play: { title: "jouer", hint: "mains en « y », elles pivotent d'avant en arrière au niveau des poignets." },
  sleep: { title: "dormir", hint: "main plate contre la joue, la tête penche comme sur un oreiller.", shape: b("inline", [E, E, E, E], -0.18) },
  drink: { title: "boire", hint: "main arrondie qui bascule vers la bouche, comme un verre." },
  eat: { title: "manger", hint: "le bout des doigts réunis tapote la bouche plusieurs fois." },
  friend: { title: "ami", hint: "les mains se serrent, comme une poignée de main gardée contre soi." },
  family: { title: "famille", hint: "mains en « f », elles décrivent un cercle et se retrouvent." },
  doctor: { title: "médecin", hint: "deux doigts tapotent l'intérieur du poignet, comme pour prendre le pouls." },
  school: { title: "école", hint: "les mains plates tapent l'une contre l'autre deux fois." },
  home: { title: "maison", hint: "les mains plates se rejoignent par le bout des doigts et forment un toit.", shape: b("across", [E, E, E, E], 0.16) },
  wait: { title: "attendre", hint: "les doigts pianotent sur le dos de ton autre main." },
  come: { title: "venir", hint: "l'index t'appelle vers toi." },
  go: { title: "aller", hint: "l'index pointe et s'éloigne de toi." },
  more: { title: "encore", hint: "le bout des doigts réunis se touche deux fois." },
  finished: { title: "fini", hint: "les mains ouvertes balayent vers l'extérieur, paumes vers le bas." },
  happy: { title: "content", hint: "les mains plates remontent sur la poitrine, légères et rapides." },
  sad: { title: "triste", hint: "le bout des doigts descend le long des joues, comme des larmes." },
  angry: { title: "en colère", hint: "main en griffe devant le visage, crispée." },
  scared: { title: "peur", hint: "les mains en griffe tremblent devant la poitrine." },
  love: { title: "aimer", hint: "la main plate se pose sur le cœur.", shape: b("inline", [E, E, E, E], 0.22) },
  good: { title: "bien", hint: "pouce levé, poing fermé.", shape: b("up", [F, F, F, F], 0.18) },
  bad: { title: "mal", hint: "la main plate au menton se retourne et s'éloigne, paume vers le bas." },
  want: { title: "vouloir", hint: "la main en griffe se ramène vers la poitrine." },
  like: { title: "aimer bien", hint: "le pouce et le majeur partent de la poitrine en se rapprochant." },
  mom: { title: "maman", hint: "le bout des doigts d'une main plate effleure la joue deux fois." },
  dad: { title: "papa", hint: "les doigts pliés tapotent le menton, comme une barbe." },
  baby: { title: "bébé", hint: "les bras bercent de gauche à droite." },
  book: { title: "livre", hint: "paumes plates l'une contre l'autre, puis elles s'ouvrent comme une couverture." },
  ball: { title: "ballon", hint: "les mains arrondies tiennent un ballon invisible." },
  music: { title: "musique", hint: "les index dirigent doucement dans l'air." },
  hot: { title: "chaud", hint: "la main plate essuie le front." },
  cold: { title: "froid", hint: "les poings grelottent près du corps." },
  where: { title: "où", hint: "mains ouvertes, paumes vers le haut, elles s'écartent sur les côtés." },
  name: { title: "nom", hint: "les mains à deux doigts se croisent et se tapotent." },
  again: { title: "recommencer", hint: "la main arrondie se retourne et se pose sur ta paume." },
  now: { title: "maintenant", hint: "les mains pliées descendent ensemble, une fois." },
  today: { title: "aujourd'hui", hint: "le signe « maintenant », puis la main pointe vers le bas." },
  night: { title: "nuit", hint: "les mains plates se croisent devant le visage et ferment la journée." },
  morning: { title: "matin", hint: "la main plate monte depuis le creux du coude, comme le soleil qui se lève." },
  dog: { title: "chien", hint: "la main plate tapote le côté de la jambe." },
  cat: { title: "chat", hint: "les doigts pincés partent de la joue et dessinent des moustaches." },
  fish: { title: "poisson", hint: "la main plate ondule vers l'avant, comme un poisson qui nage." },
  sun: { title: "soleil", hint: "les doigts s'ouvrent au-dessus de la tête, comme des rayons." },
  rain: { title: "pluie", hint: "les doigts tombent en voletant devant toi." },
  car: { title: "voiture", hint: "les poings tiennent et tournent un volant invisible." },
  open: { title: "ouvrir", hint: "les mains plates s'écartent comme des portes." },
  big: { title: "grand", hint: "les mains ouvertes s'écartent largement." },
  small: { title: "petit", hint: "les mains plates se rapprochent." },
  boy: { title: "garçon", hint: "l'index effleure le menton." },
  girl: { title: "fille", hint: "l'index descend le long de la joue." },
  man: { title: "homme", hint: "la main au menton descend, comme une barbe." },
  woman: { title: "femme", hint: "le bout des doigts descend le long de la joue." },
  brother: { title: "frère" },
  sister: { title: "sœur" },
  grandma: { title: "mamie" },
  grandpa: { title: "papy" },
  teacher: { title: "professeur", hint: "les index partent des tempes vers l'avant, puis le signe « personne »." },
  me: { title: "moi", hint: "l'index pointe vers ta poitrine." },
  you: { title: "toi", hint: "l'index pointe vers l'autre personne." },
  we: { title: "nous", hint: "l'index dessine un petit cercle qui t'englobe avec les gens autour." },
  who: { title: "qui", hint: "l'index tourne devant la bouche." },
  what: { title: "quoi", hint: "mains ouvertes, paumes vers le haut, elles se secouent doucement." },
  when: { title: "quand" },
  why: { title: "pourquoi", hint: "l'index à la tempe s'éloigne, avec un air interrogateur." },
  how: { title: "comment", hint: "les mains pliées roulent l'une sur l'autre." },
  excited: { title: "enthousiaste" },
  proud: { title: "fier", hint: "le pouce du poing remonte le long de la poitrine." },
  sick: { title: "malade", hint: "main plate sur le front, puis sur le ventre." },
  bored: { title: "s'ennuyer", hint: "l'index tapote le côté du nez." },
  nervous: { title: "nerveux" },
  calm: { title: "calme", hint: "mains plates, paumes vers le bas, elles appuient lentement vers le bas." },
  surprised: { title: "surpris", hint: "les doigts près des yeux s'ouvrent d'un coup." },
  milk: { title: "lait", hint: "les poings s'ouvrent et se ferment, comme pour traire." },
  apple: { title: "pomme" },
  cookie: { title: "biscuit" },
  pizza: { title: "pizza" },
  juice: { title: "jus" },
  bread: { title: "pain", hint: "la main plate tranche ton autre main, comme pour couper une baguette." },
  candy: { title: "bonbon" },
  red: { title: "rouge", hint: "l'index effleure les lèvres." },
  blue: { title: "bleu" },
  green: { title: "vert" },
  yellow: { title: "jaune" },
  purple: { title: "violet" },
  color_orange: { title: "orange" },
  black: { title: "noir" },
  white: { title: "blanc" },
  pink: { title: "rose" },
  brown: { title: "marron" },
  learn: { title: "apprendre", hint: "les doigts pincés emportent quelque chose de la paume jusqu'au front." },
  work: { title: "travailler", hint: "les mains plates se tranchent l'une contre l'autre, deux fois." },
  know: { title: "savoir", hint: "le bout des doigts tapote le front." },
  think: { title: "penser", hint: "l'index tourne à la tempe." },
  understand: { title: "comprendre", hint: "la main plate au front bascule vers l'avant." },
  see: { title: "voir", hint: "deux doigts partent des yeux vers l'avant." },
  sign: { title: "signer", hint: "les mains tournent à tour de rôle devant toi." },
  read: { title: "lire", hint: "deux doigts parcourent ta paume plate de haut en bas." },
  write: { title: "écrire", hint: "les doigts pincés écrivent sur ta paume." },
  walk: { title: "marcher", hint: "deux doigts marchent vers l'avant, pointés vers le bas." },
  run: { title: "courir", hint: "les bras se balancent, comme en courant." },
  give: { title: "donner", hint: "la main plate avance, paume vers le haut, pour offrir." },
  make: { title: "faire" },
  need: { title: "avoir besoin" },
  store: { title: "magasin" },
  hospital: { title: "hôpital", hint: "les doigts dessinent une croix sur le haut du bras." },
  park: { title: "parc" },
  library: { title: "bibliothèque" },
  restaurant: { title: "restaurant" },
  tomorrow: { title: "demain", hint: "l'index à la joue avance." },
  yesterday: { title: "hier", hint: "le pouce par-dessus l'épaule pointe vers l'arrière." },
  week: { title: "semaine" },
  later: { title: "plus tard", hint: "la main plate part du côté de la tête et bascule vers l'avant." },
  afternoon: { title: "après-midi" },
  bird: { title: "oiseau", hint: "l'index et le pouce s'ouvrent et se ferment devant la bouche, comme un bec." },
  horse: { title: "cheval" },
  cow: { title: "vache", hint: "mains en « y » aux tempes, comme des cornes." },
  bear: { title: "ours", hint: "les mains en griffe grattent la poitrine." },
  rabbit: { title: "lapin", hint: "deux doigts sur la tête s'agitent comme des oreilles." },
  monkey: { title: "singe", hint: "les mains en griffe grattent les côtés du corps." },
  elephant: { title: "éléphant", hint: "la main dessine une trompe qui descend du nez." },
  snow: { title: "neige", hint: "les doigts tombent lentement en voletant." },
  wind: { title: "vent", hint: "les mains ouvertes se balancent de gauche à droite." },
  tree: { title: "arbre", hint: "avant-bras levé, doigts écartés comme des branches." },
  flower: { title: "fleur", hint: "les doigts pincés s'ouvrent sous le nez, comme une fleur qui éclot." },
  welcome: { title: "de rien" },
  excuse_me: { title: "excusez-moi" },
  nice_to_meet: { title: "enchanté" },
  phone: { title: "téléphone", hint: "main en « y » à l'oreille." },
  computer: { title: "ordinateur", hint: "les doigts tapent dans l'air, comme sur un clavier." },
  shoes: { title: "chaussures" },
  clothes: { title: "vêtements", hint: "les mains plates descendent le long de la poitrine." },
  careful: { title: "attention", hint: "l'index tapote sous l'œil." },
  police: { title: "police" },
  fire: { title: "feu", hint: "les doigts vacillent vers le haut, comme des flammes." },
  lost: { title: "perdu" },
  call: { title: "appeler", hint: "main en « y » à l'oreille, elle s'éloigne." },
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

// the shape and how-to for each letter, in french. the camera checks the
// shared shapes above, so these describe exactly what it looks for.
export const LSF_LETTERS: Record<LetterGestureId, { shape: string; hint: string }> = {
  letter_a: { shape: "poing fermé, le pouce posé sur le côté.", hint: "fais un poing, puis pose le pouce contre le côté de l'index, à plat, sans le rentrer." },
  letter_b: { shape: "quatre doigts levés et serrés, pouce replié dans la paume.", hint: "doigts bien droits et collés ; le pouce traverse la paume jusqu'à la base de l'auriculaire." },
  letter_c: { shape: "doigts et pouce arrondis comme la lettre c.", hint: "forme un c détendu : les doigts s'arrondissent ensemble, le pouce leur répond de l'autre côté." },
  letter_d: { shape: "index levé, les autres doigts touchent le pouce.", hint: "index bien droit ; les trois autres doigts se replient et touchent le bout du pouce." },
  letter_e: { shape: "doigts repliés, pouce en travers sous le bout des doigts.", hint: "plie les doigts à la deuxième phalange ; le pouce se glisse à l'horizontale sous le bout des doigts." },
  letter_f: { shape: "pouce et index en rond, trois doigts levés.", hint: "fais un « ok » avec le pouce et l'index ; les trois autres doigts restent levés et écartés." },
  letter_g: { shape: "poing sur le côté, pouce et index pointés vers l'avant.", hint: "poing sur le côté ; le pouce et l'index s'allongent en parallèle, comme un petit pistolet." },
  letter_h: { shape: "index et majeur l'un sur l'autre, pointés sur le côté.", hint: "deux doigts serrés, pointés sur le côté ; les deux autres et le pouce restent repliés." },
  letter_i: { shape: "auriculaire levé, les autres doigts repliés.", hint: "fais un poing et lève seulement l'auriculaire, sans bouger le poignet." },
  letter_j: { shape: "la main en i dessine un petit j dans l'air.", hint: "pars du « i » ; trace le crochet d'un j, l'auriculaire mène la courbe." },
  letter_k: { shape: "index levé, majeur en avant, pouce entre les deux.", hint: "un v avec l'index levé et le majeur incliné vers l'avant ; le pouce se pose dans le creux du v." },
  letter_l: { shape: "index levé et pouce sur le côté, un angle bien droit.", hint: "pouce sur le côté, index bien droit ; les trois autres doigts sont repliés." },
  letter_m: { shape: "pouce caché sous les trois premiers doigts.", hint: "replie les trois premiers doigts sur le pouce ; l'auriculaire reste plié sur le côté." },
  letter_n: { shape: "pouce caché sous les deux premiers doigts.", hint: "replie l'index et le majeur sur le pouce ; l'annulaire et l'auriculaire restent serrés." },
  letter_o: { shape: "les doigts s'arrondissent jusqu'au pouce, en rond.", hint: "le bout de tous les doigts touche le pouce pour former un o bien rond, détendu, pas pincé." },
  letter_p: { shape: "la main en k, tournée pour que l'index pointe vers le bas.", hint: "fais un « k », puis bascule toute la main pour que l'index vise le sol." },
  letter_q: { shape: "la main en g, tournée pour que les doigts pointent vers le bas.", hint: "fais un « g », puis bascule les jointures vers l'avant : le pouce et l'index visent le sol." },
  letter_r: { shape: "index et majeur croisés, les autres repliés.", hint: "croise l'index par-dessus le majeur ; les autres doigts se replient, le pouce en travers." },
  letter_s: { shape: "poing fermé, le pouce passé devant les doigts.", hint: "poing serré ; le pouce passe devant les doigts, pas sur le côté." },
  letter_t: { shape: "le pouce sort entre l'index et le majeur.", hint: "replie les quatre doigts ; le bout du pouce ressort entre l'index et le majeur." },
  letter_u: { shape: "index et majeur levés et collés, les autres repliés.", hint: "deux doigts levés qui se touchent ; l'annulaire et l'auriculaire se replient sur le pouce." },
  letter_v: { shape: "index et majeur levés, écartés en v.", hint: "index et majeur bien droits mais écartés ; le pouce tient l'annulaire et l'auriculaire repliés." },
  letter_w: { shape: "index, majeur et annulaire levés, un w à trois doigts.", hint: "trois doigts levés en éventail ; le pouce tient l'auriculaire contre la paume." },
  letter_x: { shape: "index plié en crochet.", hint: "poing avec l'index sorti et plié à la deuxième phalange ; les autres doigts restent serrés." },
  letter_y: { shape: "pouce et auriculaire tendus, les trois du milieu repliés.", hint: "tends le pouce et l'auriculaire ; l'index, le majeur et l'annulaire se replient dans la paume." },
  letter_z: { shape: "l'index tendu dessine un z dans l'air.", hint: "pointe avec l'index et trace un z bien net, en trois traits rapides, doigts serrés." },
};

// lsf counts from the thumb: one is a thumb, two adds the index, and so on
export const LSF_NUMBERS: Partial<Record<NumberGestureId, Entry>> = {
  num_1: { title: "1", hint: "pouce levé, les autres doigts fermés.", shape: b("up", [F, F, F, F], 0.3) },
  num_2: { title: "2", hint: "pouce et index tendus.", shape: b("side", [E, F, F, F], 0.1) },
  num_3: { title: "3", hint: "pouce, index et majeur tendus." },
  num_4: { title: "4", hint: "quatre doigts levés, pouce replié." },
  num_5: { title: "5", hint: "toute la main ouverte." },
  num_0: { title: "0", hint: "les doigts s'arrondissent jusqu'au pouce, en « o »." },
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
const FINGER_NAMES = ["l'index", "le majeur", "l'annulaire", "l'auriculaire"] as const;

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
  if (up.length === 4) parts.push("les quatre doigts levés");
  else if (up.length === 0 && bent.length === 0) parts.push("les doigts repliés dans la paume");
  else if (up.length) parts.push(`${list(up)} ${up.length > 1 ? "levés" : "levé"}`);
  if (bent.length === 4) parts.push("les quatre doigts arrondis");
  else if (bent.length) parts.push(`${list(bent)} ${bent.length > 1 ? "arrondis" : "arrondi"}`);
  parts.push(thumbUp ? "le pouce vers le haut" : thumbOut ? "le pouce sur le côté" : "le pouce replié");
  return `forme de la main : ${parts.join(", ")}.`;
}

function list(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}

export type { GestureId };
