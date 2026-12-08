import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { addDays, dayKey, weekdayIndex } from "@/lib/dates";
import { useAppStore } from "@/lib/store";

// the playful economy: fives (coins), streak freezes, double-xp boosts, a
// daily chest, weekly leagues and the counters behind achievements. all of
// it lives on this device, per profile.

export type ShopItemId = "freeze" | "boost" | "hiffy-mint" | "hiffy-sun" | "hiffy-coral" | "hiffy-night" | "confetti-stars" | "confetti-hearts";

export type ShopItem = {
  id: ShopItemId;
  name: string;
  blurb: string;
  price: number;
  kind: "power" | "look";
  icon: string;
};

export const SHOP: ShopItem[] = [
  { id: "freeze", name: "streak freeze", blurb: "miss a day and your streak stays put. hold up to two.", price: 60, kind: "power", icon: "🧊" },
  { id: "boost", name: "double xp, 15 min", blurb: "every sign counts twice in your league for fifteen minutes.", price: 40, kind: "power", icon: "⚡" },
  { id: "hiffy-mint", name: "mint hiffy", blurb: "a fresh coat of mint for your buddy.", price: 120, kind: "look", icon: "🟢" },
  { id: "hiffy-sun", name: "sunshine hiffy", blurb: "warm yellow, like a good morning.", price: 120, kind: "look", icon: "🟡" },
  { id: "hiffy-coral", name: "coral hiffy", blurb: "the same warm coral as your buttons.", price: 150, kind: "look", icon: "🟠" },
  { id: "hiffy-night", name: "midnight hiffy", blurb: "deep plum with glowing eyes.", price: 200, kind: "look", icon: "🟣" },
  { id: "confetti-stars", name: "star confetti", blurb: "celebrations rain little stars.", price: 90, kind: "look", icon: "⭐" },
  { id: "confetti-hearts", name: "heart confetti", blurb: "celebrations rain hearts.", price: 90, kind: "look", icon: "💖" },
];

export const MAX_FREEZES = 2;
export const BOOST_MS = 15 * 60_000;

export type LedgerEntry = { at: number; amount: number; why: string };

type Wallet = {
  coins: number;
  freezes: number;
  boostUntil: number;
  owned: ShopItemId[];
  skin: ShopItemId | null;
  confetti: ShopItemId | null;
  chestDay: string | null;
  frozenDays: string[];
  bonusXpByDay: Record<string, number>;
  ledger: LedgerEntry[];
  // achievement counters
  bestCombo: number;
  perfectQuizzes: number;
  languages: string[];
  earlyBird: boolean;
  nightOwl: boolean;
  // leagues
  tier: number;
  tierWeek: string | null;
  lastResult: { week: string; rank: number; moved: -1 | 0 | 1 } | null;
  seenAchievements: string[];
  claimedChallenges: string[];
};

const EMPTY: Wallet = {
  coins: 0,
  freezes: 0,
  boostUntil: 0,
  owned: [],
  skin: null,
  confetti: null,
  chestDay: null,
  frozenDays: [],
  bonusXpByDay: {},
  ledger: [],
  bestCombo: 0,
  perfectQuizzes: 0,
  languages: [],
  earlyBird: false,
  nightOwl: false,
  tier: 0,
  tierWeek: null,
  lastResult: null,
  seenAchievements: [],
  claimedChallenges: [],
};

type State = {
  wallets: Record<string, Wallet>;
  earn: (amount: number, why: string) => void;
  buy: (id: ShopItemId) => "ok" | "poor" | "full" | "owned";
  wear: (id: ShopItemId | null, slot: "skin" | "confetti") => void;
  openChest: () => number | null;
  logXp: (xp: number) => void;
  noteCombo: (combo: number) => void;
  notePerfectQuiz: () => void;
  noteLanguage: (lang: string) => void;
  useFreezeFor: (day: string) => void;
  settleLeague: (week: string, rank: number, size: number) => void;
  markSeen: (ids: string[]) => void;
  claimChallenge: (id: string, reward: number, why: string) => void;
};

export function pidNow(): string {
  return useAppStore.getState().currentProfileId ?? "guest";
}

function patch(state: State, fn: (w: Wallet) => Partial<Wallet>): Pick<State, "wallets"> {
  const pid = pidNow();
  const w = { ...EMPTY, ...state.wallets[pid] };
  return { wallets: { ...state.wallets, [pid]: { ...w, ...fn(w) } } };
}

function addLedger(w: Wallet, amount: number, why: string): LedgerEntry[] {
  return [{ at: Date.now(), amount, why }, ...w.ledger].slice(0, 30);
}

/** the daily chest is the same for everyone on a given day: 10 to 35 fives */
export function chestFor(day: string): number {
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 10 + (h % 26);
}

export const useRewards = create<State>()(
  persist(
    (set, get) => ({
      wallets: {},
      earn: (amount, why) => {
        if (amount <= 0) return;
        set((s) => patch(s, (w) => ({ coins: w.coins + amount, ledger: addLedger(w, amount, why) })));
      },
      buy: (id) => {
        const item = SHOP.find((i) => i.id === id);
        const w = { ...EMPTY, ...get().wallets[pidNow()] };
        if (!item) return "poor";
        if (item.kind === "look" && w.owned.includes(id)) return "owned";
        if (id === "freeze" && w.freezes >= MAX_FREEZES) return "full";
        if (w.coins < item.price) return "poor";
        set((s) =>
          patch(s, (cur) => ({
            coins: cur.coins - item.price,
            ledger: addLedger(cur, -item.price, item.name),
            freezes: id === "freeze" ? cur.freezes + 1 : cur.freezes,
            boostUntil: id === "boost" ? Math.max(Date.now(), cur.boostUntil) + BOOST_MS : cur.boostUntil,
            owned: item.kind === "look" ? [...cur.owned, id] : cur.owned,
            skin: id.startsWith("hiffy-") ? id : cur.skin,
            confetti: id.startsWith("confetti-") ? id : cur.confetti,
          })),
        );
        return "ok";
      },
      wear: (id, slot) => set((s) => patch(s, () => ({ [slot]: id }))),
      openChest: () => {
        const today = dayKey();
        const w = { ...EMPTY, ...get().wallets[pidNow()] };
        if (w.chestDay === today) return null;
        const amount = chestFor(today);
        set((s) => patch(s, (cur) => ({ chestDay: today, coins: cur.coins + amount, ledger: addLedger(cur, amount, "daily chest") })));
        return amount;
      },
      logXp: (xp) => {
        if (xp <= 0) return;
        const now = new Date();
        const today = dayKey(now);
        const hour = now.getHours();
        set((s) =>
          patch(s, (w) => {
            const boosted = w.boostUntil > Date.now();
            const coins = Math.max(1, Math.round(xp / 10)) * (boosted ? 2 : 1);
            return {
              coins: w.coins + coins,
              ledger: addLedger(w, coins, boosted ? "signing, boosted" : "signing"),
              bonusXpByDay: boosted ? { ...w.bonusXpByDay, [today]: (w.bonusXpByDay[today] ?? 0) + xp } : w.bonusXpByDay,
              earlyBird: w.earlyBird || hour < 8,
              nightOwl: w.nightOwl || hour >= 22,
            };
          }),
        );
      },
      noteCombo: (combo) => set((s) => patch(s, (w) => ({ bestCombo: Math.max(w.bestCombo, combo) }))),
      notePerfectQuiz: () => set((s) => patch(s, (w) => ({ perfectQuizzes: w.perfectQuizzes + 1 }))),
      noteLanguage: (lang) =>
        set((s) => patch(s, (w) => (w.languages.includes(lang) ? {} : { languages: [...w.languages, lang] }))),
      useFreezeFor: (day) =>
        set((s) =>
          patch(s, (w) =>
            w.freezes > 0 && !w.frozenDays.includes(day) ? { freezes: w.freezes - 1, frozenDays: [...w.frozenDays, day].slice(-40) } : {},
          ),
        ),
      settleLeague: (week, rank, size) =>
        set((s) =>
          patch(s, (w) => {
            if (w.tierWeek === week) return {};
            const moved: -1 | 0 | 1 = rank <= 5 ? 1 : rank > size - 4 ? -1 : 0;
            const tier = Math.max(0, Math.min(LEAGUE_TIERS.length - 1, w.tier + moved));
            const prize = rank === 1 ? 50 : rank <= 3 ? 30 : rank <= 5 ? 15 : 0;
            return {
              tier,
              tierWeek: week,
              lastResult: { week, rank, moved },
              coins: w.coins + prize,
              ledger: prize ? addLedger(w, prize, `league, #${rank}`) : w.ledger,
            };
          }),
        ),
      markSeen: (ids) => set((s) => patch(s, (w) => ({ seenAchievements: [...new Set([...w.seenAchievements, ...ids])] }))),
      claimChallenge: (id, reward, why) =>
        set((s) =>
          patch(s, (w) =>
            w.claimedChallenges.includes(id)
              ? {}
              : { claimedChallenges: [...w.claimedChallenges, id], coins: w.coins + reward, ledger: addLedger(w, reward, why) },
          ),
        ),
    }),
    { name: "highfive-rewards", storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

export function useWallet(): Wallet {
  const pid = useAppStore((s) => s.currentProfileId) ?? "guest";
  const w = useRewards((s) => s.wallets[pid]);
  return w ? { ...EMPTY, ...w } : EMPTY;
}

export function walletNow(): Wallet {
  return { ...EMPTY, ...useRewards.getState().wallets[pidNow()] };
}

// ---------- streaks with freezes ----------

/**
 * the streak, counted from daily xp, where a frozen day keeps the chain.
 * today not being active yet doesn't break anything.
 */
export function streakFrom(xpByDay: Record<string, number> | undefined, frozen: readonly string[], fallback: number): number {
  if (!xpByDay || Object.keys(xpByDay).length === 0) return fallback;
  const active = (d: string) => (xpByDay[d] ?? -1) >= 0 || frozen.includes(d);
  let day = dayKey();
  if (!active(day)) day = addDays(day, -1);
  let n = 0;
  for (let i = 0; i < 40 && active(day); i++) {
    if ((xpByDay[day] ?? -1) >= 0) n++;
    day = addDays(day, -1);
  }
  // the history only reaches back five weeks; past that, trust the server
  return n >= 34 ? Math.max(n, fallback) : n;
}

// ---------- leagues ----------

export const LEAGUE_TIERS = [
  { name: "pebble", color: "#b9b2a6", glow: "rgba(185,178,166,0.5)" },
  { name: "shell", color: "#ffb4a2", glow: "rgba(255,180,162,0.5)" },
  { name: "coral", color: "#ff7a59", glow: "rgba(255,122,89,0.5)" },
  { name: "pearl", color: "#d8d2ff", glow: "rgba(185,176,255,0.6)" },
  { name: "comet", color: "#7b83f0", glow: "rgba(123,131,240,0.6)" },
  { name: "aurora", color: "#6fd3b0", glow: "rgba(111,211,176,0.6)" },
  { name: "galaxy", color: "#2b2560", glow: "rgba(61,63,143,0.7)" },
] as const;

/** monday of the week a day falls in */
export function weekOf(day: string): string {
  return addDays(day, -weekdayIndex(day));
}

export function weekXp(xpByDay: Record<string, number> | undefined, bonus: Record<string, number>, week: string): number {
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(week, i);
    sum += Math.max(0, xpByDay?.[d] ?? 0) + (bonus[d] ?? 0);
  }
  return sum;
}

const BUDDY_NAMES = [
  "luna", "kai", "zara", "theo", "maya", "eli", "noor", "finn", "ivy", "omar", "pia", "ravi", "sol", "tess", "uma", "wren", "yuki", "ezra", "lila", "milo",
];
const BUDDY_COLOURS = ["#ffb4a2", "#9fe3cb", "#c9bfff", "#ffd25e", "#a9b0ff", "#ff9670"];

function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export type LeagueRow = { id: string; name: string; xp: number; you: boolean; colour: string };

/**
 * this week's table. the other players are practice buddies (made up, and
 * labelled that way in the page) whose pace scales with your tier, so
 * there's always someone just ahead to chase.
 */
export function leagueTable(week: string, tier: number, you: { name: string; xp: number }, now = new Date()): LeagueRow[] {
  const rand = seeded(`${week}:${tier}`);
  const elapsed = Math.min(1, (weekdayIndex(dayKey(now)) + now.getHours() / 24) / 7);
  const pace = 260 + tier * 140;
  const rows: LeagueRow[] = [];
  const names = [...BUDDY_NAMES].sort(() => rand() - 0.5).slice(0, 14);
  names.forEach((name, i) => {
    const weekly = Math.round(pace * (0.25 + rand() * 1.6));
    rows.push({ id: `buddy-${name}`, name, xp: Math.round(weekly * elapsed * (0.8 + rand() * 0.4)), you: false, colour: BUDDY_COLOURS[i % BUDDY_COLOURS.length] });
  });
  rows.push({ id: "you", name: you.name, xp: you.xp, you: true, colour: "#17152b" });
  return rows.sort((a, b) => b.xp - a.xp || (a.you ? -1 : 1));
}

export function msToWeekEnd(now = new Date()): number {
  const end = new Date(now);
  end.setDate(end.getDate() + (7 - ((end.getDay() + 6) % 7)));
  end.setHours(0, 0, 0, 0);
  return end.getTime() - now.getTime();
}
