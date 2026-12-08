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
  const table = SPOKEN_FR;
  return finish(
    words.map((id) => table[id] ?? signTitle(id)),
    question,
    ids,
    lang,
  );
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
