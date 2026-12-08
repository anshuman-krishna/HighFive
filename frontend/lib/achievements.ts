// tiered badges. each one climbs through levels as a number grows, so
// there's always a next rung in sight.

export type BadgeStats = {
  streak: number;
  longest: number;
  totalXp: number;
  collected: number;
  shiny: number;
  lessons: number;
  units: number;
  bestCombo: number;
  perfectQuizzes: number;
  languages: number;
  earlyBird: boolean;
  nightOwl: boolean;
  tier: number;
};

export type BadgeDef = {
  id: string;
  name: string;
  icon: string;
  tint: [string, string, string];
  /** what each level asks for */
  steps: number[];
  unit: string;
  read: (s: BadgeStats) => number;
};

export const BADGES: BadgeDef[] = [
  { id: "wildfire", name: "wildfire", icon: "🔥", tint: ["#ffe2c4", "#ff9a52", "#d9692f"], steps: [3, 7, 14, 30, 100], unit: "day streak", read: (s) => Math.max(s.streak, s.longest) },
  { id: "sage", name: "sage", icon: "🦉", tint: ["#e4e6ff", "#9aa1ff", "#5b5fd6"], steps: [100, 500, 1500, 5000, 12000], unit: "xp", read: (s) => s.totalXp },
  { id: "collector", name: "collector", icon: "🎒", tint: ["#d9f6ea", "#6fd3b0", "#2f9572"], steps: [10, 25, 60, 120, 198], unit: "signs collected", read: (s) => s.collected },
  { id: "sharpshooter", name: "sharpshooter", icon: "🎯", tint: ["#ffe0ec", "#f2689f", "#b0306a"], steps: [3, 10, 30, 60, 120], unit: "shiny stickers", read: (s) => s.shiny },
  { id: "scholar", name: "scholar", icon: "📚", tint: ["#fff3cc", "#ffd25e", "#c98612"], steps: [1, 5, 15, 30, 48], unit: "lessons", read: (s) => s.lessons },
  { id: "explorer", name: "explorer", icon: "🗺️", tint: ["#ffe4d8", "#ff8f6a", "#c4421f"], steps: [1, 2, 4, 6, 7], unit: "units finished", read: (s) => s.units },
  { id: "combo", name: "combo king", icon: "👑", tint: ["#f1eeff", "#b7a6ff", "#6c55e0"], steps: [3, 5, 8, 12, 20], unit: "lock-ins in a row", read: (s) => s.bestCombo },
  { id: "quizwhiz", name: "quiz whiz", icon: "⚡", tint: ["#fff6c2", "#ffe27a", "#c98612"], steps: [1, 3, 10, 25, 50], unit: "perfect quizzes", read: (s) => s.perfectQuizzes },
  { id: "polyglot", name: "two languages", icon: "🌍", tint: ["#dff4ff", "#8fd0f5", "#2b6f9e"], steps: [2], unit: "sign languages tried", read: (s) => s.languages },
  { id: "league", name: "climber", icon: "🏔️", tint: ["#eceeff", "#a9b0ff", "#3d3f8f"], steps: [1, 2, 3, 4, 6], unit: "leagues up", read: (s) => s.tier },
  { id: "earlybird", name: "early bird", icon: "🌅", tint: ["#fff0d9", "#ffc98a", "#d98a2f"], steps: [1], unit: "practice before 8am", read: (s) => (s.earlyBird ? 1 : 0) },
  { id: "nightowl", name: "night owl", icon: "🌙", tint: ["#e7e4ff", "#8e86d9", "#3b3480"], steps: [1], unit: "practice after 10pm", read: (s) => (s.nightOwl ? 1 : 0) },
];

export type BadgeState = {
  def: BadgeDef;
  value: number;
  level: number;
  max: number;
  next: number | null;
  progress: number;
};

export function badgeStates(stats: BadgeStats): BadgeState[] {
  return BADGES.map((def) => {
    const value = def.read(stats);
    const level = def.steps.filter((s) => value >= s).length;
    const next = def.steps[level] ?? null;
    const prev = level > 0 ? def.steps[level - 1] : 0;
    const progress = next == null ? 1 : Math.max(0, Math.min(1, (value - prev) / (next - prev)));
    return { def, value, level, max: def.steps.length, next, progress };
  });
}

export const LEVEL_NAMES = ["", "I", "II", "III", "IV", "V"];
