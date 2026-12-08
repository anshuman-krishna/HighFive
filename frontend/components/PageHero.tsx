import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";

type Tint = "coral" | "mint" | "lilac" | "sun" | "sky" | "rose";

const TINTS: Record<Tint, { a: string; b: string; edge: string; ink: string; chip: string }> = {
  coral: { a: "#ffe2d3", b: "#ffb08a", edge: "#d9693f", ink: "#9e3218", chip: "#fff0e8" },
  mint: { a: "#dcf7ec", b: "#86dcbc", edge: "#2f9572", ink: "#1f6b52", chip: "#e9fbf3" },
  lilac: { a: "#ece8ff", b: "#b9acff", edge: "#6c55e0", ink: "#4a37b5", chip: "#f3f0ff" },
  sun: { a: "#fff4cc", b: "#ffd65e", edge: "#c98612", ink: "#7a5200", chip: "#fff9e3" },
  sky: { a: "#e1f3ff", b: "#9fd4f5", edge: "#2b6f9e", ink: "#1f5577", chip: "#eef8ff" },
  rose: { a: "#ffe3ee", b: "#ff9fc2", edge: "#c43a76", ink: "#9a2257", chip: "#fff0f6" },
};

/**
 * the top of an inner page: a chunky icon key, a coloured tag, a title
 * with one word underlined in marker, and room for buttons.
 */
export function PageHero({
  icon,
  tint = "coral",
  kicker,
  title,
  mark,
  children,
  actions,
  aside,
  size = "md",
  className = "",
}: {
  icon: IconName;
  tint?: Tint;
  kicker: string;
  title: string;
  /** a word in the title to underline */
  mark?: string;
  children?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  /** sm keeps the title to a quieter size, for pages that are mostly tools */
  size?: "sm" | "md";
  className?: string;
}) {
  const t = TINTS[tint];
  const parts = mark && title.includes(mark) ? title.split(mark) : null;
  return (
    <header className={`relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between ${className}`}>
      <div className="flex max-w-3xl items-start gap-5">
        <span
          className="hf-hero-icon hidden shrink-0 sm:grid"
          style={{ "--hi-a": t.a, "--hi-b": t.b, "--hi-edge": t.edge, color: t.ink } as React.CSSProperties}
          aria-hidden
        >
          <Icon name={icon} size={34} />
        </span>
        <div className="flex flex-col gap-2">
          <span className="self-start rounded-full px-3 py-1 text-xs font-bold" style={{ background: t.chip, color: t.ink, boxShadow: `inset 0 0 0 1.5px ${t.b}` }}>
            {kicker}
          </span>
          <h1 className={`font-display font-bold leading-[1.05] tracking-tight ${size === "sm" ? "text-3xl md:text-4xl" : "text-4xl md:text-5xl"}`}>
            {parts ? (
              <>
                {parts[0]}
                <span className="hf-marker" style={{ "--mk": t.b } as React.CSSProperties}>
                  {mark}
                </span>
                {parts.slice(1).join(mark)}
              </>
            ) : (
              title
            )}
          </h1>
          {children && <div className="max-w-2xl text-ink-soft">{children}</div>}
          {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>
      {aside}
    </header>
  );
}
