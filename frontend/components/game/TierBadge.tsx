import { LEAGUE_TIERS } from "@/lib/rewards";

/** a chunky gem for a league tier, with a visible edge so it reads as an object */
export function TierBadge({ tier, size = 72, locked = false }: { tier: number; size?: number; locked?: boolean }) {
  const t = LEAGUE_TIERS[tier] ?? LEAGUE_TIERS[0];
  const id = `tier-${tier}-${locked ? "l" : "o"}`;
  const top = locked ? "#e9e6f0" : t.color;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden className="shrink-0 drop-shadow-[0_10px_14px_rgba(40,38,90,0.25)]">
      <defs>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="0.45" stopColor={top} stopOpacity="1" />
          <stop offset="1" stopColor={top} />
        </linearGradient>
      </defs>
      {/* the edge, peeking out below the face */}
      <path d="M40 10 66 24v30L40 70 14 54V24z" transform="translate(0 5)" fill={locked ? "#cfcad9" : t.color} style={{ filter: "brightness(0.72)" }} />
      <path d="M40 10 66 24v30L40 70 14 54V24z" fill={`url(#${id}-face)`} stroke="rgba(255,255,255,0.85)" strokeWidth="2" />
      <path d="M40 10 66 24 40 38 14 24z" fill="#fff" opacity={locked ? 0.35 : 0.4} />
      <path d="M40 38v32" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
      <text x="40" y="49" textAnchor="middle" fontSize="18" fontWeight="800" fill={tier === 6 && !locked ? "#fff" : "rgba(23,21,43,0.72)"} fontFamily="var(--font-space-grotesk), system-ui">
        {locked ? "?" : tier + 1}
      </text>
    </svg>
  );
}
