import { FR_EXACT, FR_TEMPLATES } from "./fr";

type Template = { re: RegExp; slots: number[]; out: string };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const TEMPLATES: Template[] = FR_TEMPLATES.map(([en, out]) => {
  const slots: number[] = [];
  const body = en
    .split(/(\{#?\d\})/)
    .map((part) => {
      const slot = part.match(/^\{(#?)(\d)\}$/);
      if (!slot) return escape(part);
      slots.push(Number(slot[2]));
      // {#0} only matches a number; {0} matches anything, even nothing
      return slot[1] ? "(\\d[\\d,.]*)" : "(.*?)";
    })
    .join("");
  return { re: new RegExp(`^${body}$`), slots, out };
});

const cache = new Map<string, string | null>();

function lookup(key: string, depth = 0): string | null {
  const hit = FR_EXACT[key];
  if (hit !== undefined) return hit;
  if (depth > 1) return null;
  for (const t of TEMPLATES) {
    const m = key.match(t.re);
    if (!m) continue;
    const parts: Record<number, string> = {};
    t.slots.forEach((slot, i) => {
      const raw = m[i + 1];
      // the changing parts are often words too ("hello with two hands")
      parts[slot] = lookup(raw, depth + 1) ?? raw;
    });
    return t.out.replace(/\{(\d)\}/g, (_, n: string) => parts[Number(n)] ?? "");
  }
  return null;
}

/** the french for a piece of interface text, or null if there isn't one */
export function toFrench(text: string): string | null {
  const key = text.replace(/\s+/g, " ").trim();
  if (!key || !/[a-z]/i.test(key)) return null;
  let fr = cache.get(key);
  if (fr === undefined) {
    fr = lookup(key);
    // a capitalised sentence start, when only the lowercase one is listed
    if (fr === null && /^[A-Z][a-z]/.test(key)) {
      const lower = lookup(key[0].toLowerCase() + key.slice(1));
      fr = lower ? lower[0].toUpperCase() + lower.slice(1) : null;
    }
    cache.set(key, fr);
  }
  if (fr === null) return null;
  const lead = text.match(/^\s*/)?.[0] ?? "";
  const trail = text.match(/\s*$/)?.[0] ?? "";
  return lead + fr + trail;
}

/** page titles come in as "lessons · HighFive"; each part is looked up */
export function titleToFrench(title: string): string | null {
  const whole = toFrench(title);
  if (whole) return whole;
  const parts = title.split(" · ");
  const fr = parts.map((p) => toFrench(p) ?? p);
  const out = fr.join(" · ");
  return out === title ? null : out;
}
