import type { SignLanguage } from "@/lib/sign-language";
import { signTitle } from "@/modules/mirror/signs";

// signed sentences don't follow spoken word order (a question word often
// comes last, little words like "is" and "the" are left out). this turns the
// signs into something a voice can read out naturally. it's a light polish,
// not a translation: the gloss is always shown alongside so nothing is hidden.

const QUESTION: Record<SignLanguage, Set<string>> = {
  asl: new Set(["who", "what", "when", "where", "why", "how"]),
  lsf: new Set(["who", "what", "when", "where", "why", "how"]),
};

const SPOKEN_EN: Record<string, string> = {
  me: "I",
  finished: "done",
  nice_to_meet: "nice to meet you",
  thank_you: "thank you",
};

const SPOKEN_FR: Record<string, string> = {
  me: "je",
  you: "tu",
  finished: "c'est fini",
};

/** the signs written the way glosses usually are: in capitals, in signing order */
export function glossOf(ids: readonly string[]): string {
  return ids.map((id) => signTitle(id).toUpperCase()).join(" ");
}

export function sentenceFrom(ids: readonly string[], lang: SignLanguage): string {
  if (ids.length === 0) return "";
  const words = [...ids];
  const q = QUESTION[lang];
  let question = false;
  // a question word at the end moves to the front: "you name what" → "what you name?"
  if (words.length > 1 && q.has(words[words.length - 1])) {
    words.unshift(words.pop() as string);
    question = true;
  } else if (words.some((w) => q.has(w))) {
    question = true;
  }
  if (lang === "asl") return finish(polishEnglish(words), question, ids, lang);
  return finish(polishFrench(words), question, ids, lang);
}

// the same everyday patterns, in french. nouns get the article a voice
// would use, and feelings take "je suis" / "tu es" (or "j'ai peur").
const WITH_ARTICLE_FR: Record<string, string> = {
  water: "l'eau", food: "la nourriture", bathroom: "les toilettes", book: "le livre", music: "la musique",
  phone: "le téléphone", dog: "le chien", cat: "le chat", home: "la maison", school: "l'école", store: "le magasin",
  mom: "maman", dad: "papa", friend: "mon ami", teacher: "le professeur", baby: "le bébé", family: "la famille",
  ball: "le ballon", car: "la voiture", milk: "le lait", apple: "la pomme", bread: "le pain", juice: "le jus",
};
// after "je veux", food and drink take "du / de l'" rather than "le"
const WANT_FR: Record<string, string> = {
  water: "de l'eau", food: "à manger", milk: "du lait", bread: "du pain", juice: "du jus", apple: "une pomme",
  book: "un livre", ball: "le ballon", music: "de la musique",
};
const FEELING_FR: Record<string, string> = {
  happy: "content", sad: "triste", tired: "fatigué", angry: "en colère", excited: "enthousiaste",
  sick: "malade", nervous: "nerveux", calm: "calme", proud: "fier", surprised: "surpris", bored: "ennuyé",
};

function polishFrench(ids: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const next = ids[i + 1];
    const after = ids[i + 2];
    const wh = QUESTION.lsf.has(id);
    // "toi nom quoi" → "comment tu t'appelles ?"
    if (wh && (next === "you" || next === "me") && after === "name") {
      out.push(next === "you" ? "comment tu t'appelles" : "comment je m'appelle");
      i += 2;
      continue;
    }
    // "moi nom sam" → "je m'appelle sam"
    if ((id === "me" || id === "you") && next === "name") {
      out.push(id === "me" ? "je m'appelle" : "tu t'appelles");
      i++;
      continue;
    }
    if ((id === "me" || id === "you") && next === "scared") {
      out.push(id === "me" ? "j'ai peur" : "tu as peur");
      i++;
      continue;
    }
    if ((id === "me" || id === "you") && (next === "good" || next === "bad")) {
      out.push(`${id === "me" ? "je vais" : "tu vas"} ${next === "good" ? "bien" : "mal"}`);
      i++;
      continue;
    }
    if ((id === "me" || id === "you") && next && FEELING_FR[next]) {
      out.push(`${id === "me" ? "je suis" : "tu es"} ${FEELING_FR[next]}`);
      i++;
      continue;
    }
    if ((id === "me" || id === "you") && next === "want" && after && (WANT_FR[after] ?? WITH_ARTICLE_FR[after])) {
      out.push(`${id === "me" ? "je veux" : "tu veux"} ${WANT_FR[after] ?? WITH_ARTICLE_FR[after]}`);
      i += 2;
      continue;
    }
    // "merci ami" → "merci mon ami"
    if (id === "thank_you" && next && PEOPLE.has(next)) {
      out.push(`merci ${WITH_ARTICLE_FR[next] ?? signTitle(next)}`);
      i++;
      continue;
    }
    // "toilettes où" → "où sont les toilettes ?"
    if (id === "where" && next && WITH_ARTICLE_FR[next]) {
      const thing = WITH_ARTICLE_FR[next];
      out.push(`où ${thing.startsWith("les ") ? "sont" : "est"} ${thing}`);
      i++;
      continue;
    }
    out.push(SPOKEN_FR[id] ?? signTitle(id));
  }
  return out;
}

const FEELINGS = new Set(["happy", "sad", "tired", "scared", "angry", "excited", "sick", "good", "bad", "hungry", "thirsty", "nervous"]);
const PEOPLE = new Set(["mom", "dad", "friend", "teacher", "baby", "family"]);
const THINGS = new Set(["water", "food", "bathroom", "book", "music", "phone", "dog", "cat", "home", "school", "work", "store"]);

/** a handful of everyday patterns, so common sentences come out sounding natural */
function polishEnglish(ids: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const next = ids[i + 1];
    const first = i === 0;
    if ((id === "me" || id === "you") && next === "name") {
      // "me name sam" → "my name is sam"; "what you name" → "what is your name"
      const wh = out.length > 0 && QUESTION.asl.has(ids[i - 1]);
      out.push(wh ? `is ${id === "me" ? "my" : "your"} name` : `${id === "me" ? "my" : "your"} name${ids[i + 2] ? " is" : ""}`);
      i++;
      continue;
    }
    if (id === "me" && next && FEELINGS.has(next)) {
      out.push("I'm");
      continue;
    }
    if (id === "you" && next && FEELINGS.has(next)) {
      out.push("you're");
      continue;
    }
    if (first && QUESTION.asl.has(id) && next && ids.length === 2 && (THINGS.has(next) || PEOPLE.has(next))) {
      out.push(`${signTitle(id)} is`, THINGS.has(next) ? `the ${signTitle(next)}` : signTitle(next));
      i++;
      continue;
    }
    if (id === "me") {
      out.push(first ? "I" : "me");
      continue;
    }
    out.push(SPOKEN_EN[id] ?? signTitle(id));
  }
  return out;
}

function finish(spoken: string[], question: boolean, ids: readonly string[], lang: SignLanguage): string {
  // the same word twice in a row is usually emphasis or a slip, so say it once
  const deduped = spoken.filter((w, i) => w !== spoken[i - 1]);
  let text = deduped.join(" ").replace(/\s+/g, " ").trim();
  text = text.charAt(0).toUpperCase() + text.slice(1);
  const greeting = ids.length === 1 && ["hello", "thank_you", "sorry", "welcome", "please", "yes", "no", "nice_to_meet"].includes(ids[0]);
  // french puts a thin space before ? and !
  const gap = lang === "lsf" ? "\u202f" : "";
  return text + (question ? `${gap}?` : greeting ? `${gap}!` : ".");
}

export const VOICE_LANG: Record<SignLanguage, string> = { asl: "en-US", lsf: "fr-FR" };
