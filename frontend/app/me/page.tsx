"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { TierBadge } from "@/components/game/TierBadge";
import { LEVEL_NAMES, type BadgeState } from "@/lib/achievements";
import { addDays, dayKey, shortDate, weekdayLabels, weekdayIndex } from "@/lib/dates";
import { useMounted } from "@/lib/journey";
import { LEAGUE_TIERS, useWallet } from "@/lib/rewards";
import { setSound, soundOn } from "@/lib/sfx";
import { SIGN_LANGUAGES, type SignLanguage } from "@/lib/sign-language";
import { selectCurrentProfile, useAppStore } from "@/lib/store";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { useBadgeStats } from "@/modules/gamification/useBadgeStats";

export default function MePage() {
  const mounted = useMounted();
  const me = useAppStore(selectCurrentProfile);
  const stored = useAppStore((s) => s.summary);
  // everything here comes from this device or the account, so it waits for the browser
  const summary = mounted ? stored : null;
  const wallet = useWallet();
  const { stats, badges, starsTotal } = useBadgeStats();
  const xp = summary?.xp_by_day ?? {};
  const earned = badges.filter((b) => b.level > 0).length;

  return (
    <div className="container-page flex flex-col gap-8 py-10">
      <header className="hf-tile relative overflow-hidden p-7 md:p-10" style={{ "--tile-a": "#fffdf9", "--tile-b": "#f1eeff", "--tile-edge": "#d2c8ff" } as React.CSSProperties}>
        <div className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(185,176,255,0.55),transparent_65%)]" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <div className="relative">
            <span className="grid h-28 w-28 place-items-center rounded-[2rem] bg-gradient-to-br from-[#ffb36b] via-[#ff6f61] to-[#f2508a] font-display text-5xl font-bold text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_8px_0_#b82e5e,0_24px_30px_-14px_rgba(242,80,138,0.7)]">
              {mounted ? me?.display_name?.[0]?.toUpperCase() ?? "?" : "?"}
            </span>
            <span className="absolute -bottom-3 -right-3">
              <BuddyFigure size={60} act="wave" face="happy" skin={mounted ? wallet.skin : null} />
            </span>
          </div>
          <div className="flex-1">
            <h1 className="font-display text-4xl font-bold md:text-5xl">{mounted ? me?.display_name ?? "you" : "you"}</h1>
            <p className="mt-1 text-ink-soft">
              {`level ${summary?.level ?? 0} · ${summary?.total_xp ?? 0} xp · ${LEAGUE_TIERS[mounted ? wallet.tier : 0].name} league`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(mounted ? (wallet.languages as SignLanguage[]) : []).map((l) => (
                <span key={l} className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold shadow-soft">
                  {SIGN_LANGUAGES[l]?.short ?? l} · {SIGN_LANGUAGES[l]?.spoken}
                </span>
              ))}
            </div>
          </div>
          <SoundToggle />
        </div>
        <dl className="relative mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            ["🔥", stats.streak, "day streak"],
            ["🏅", stats.longest, "best streak"],
            ["⭐", starsTotal, "stars"],
            ["🎒", stats.collected, "signs collected"],
            ["📚", stats.lessons, "lessons done"],
          ].map(([icon, n, label]) => (
            <div key={label as string} className="rounded-3xl bg-white/80 p-4 shadow-soft">
              <dd className="flex items-center gap-2 font-display text-3xl font-bold">
                <span className="text-2xl">{icon}</span>
                {n}
              </dd>
              <dt className="text-xs text-ink-faint">{label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {mounted && <StreakCalendar xp={xp} frozen={wallet.frozenDays} />}
        <XpBars xp={xp} />
      </div>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">badges</h2>
            <p className="text-sm text-ink-soft">each one levels up as you go. {earned} of {badges.length} started.</p>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {badges.map((b) => (
            <li key={b.def.id}>
              <Medal badge={b} />
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <Record label="best lock-in combo" value={`×${stats.bestCombo}`} icon="👑" />
        <Record label="perfect quizzes" value={String(stats.perfectQuizzes)} icon="⚡" />
        <Record label="best day" value={`${Math.max(0, ...Object.values(xp))} xp`} icon="🚀" />
      </section>

      <div className="flex flex-wrap gap-3">
        <Button as={Link} href="/leagues">
          my league
        </Button>
        <Button as={Link} href="/stickers" variant="ghost">
          sticker book
        </Button>
      </div>
    </div>
  );
}

function Medal({ badge }: { badge: BadgeState }) {
  const { def, level, max, next, value, progress } = badge;
  const locked = level === 0;
  const done = next == null;
  return (
    <div className={`hf-panel flex h-full flex-col items-center gap-2 p-5 text-center ${locked ? "opacity-80" : ""}`} data-press>
      <div className="relative">
        <span
          className="grid h-20 w-20 place-items-center rounded-full text-4xl"
          style={{
            background: locked ? "repeating-linear-gradient(135deg,#f3f1f8 0 6px,#ecebf3 6px 12px)" : `radial-gradient(circle at 35% 30%, #fff, ${def.tint[0]} 30%, ${def.tint[1]} 75%)`,
            boxShadow: locked ? "inset 0 0 0 2px rgba(23,21,43,0.08)" : `inset 0 2px 0 rgba(255,255,255,0.7), inset 0 -4px 0 rgba(23,21,43,0.1), 0 6px 0 ${def.tint[2]}, 0 16px 22px -10px ${def.tint[1]}`,
            filter: locked ? "grayscale(1)" : undefined,
          }}
        >
          <span className={locked ? "opacity-40" : ""}>{def.icon}</span>
        </span>
        {level > 0 && (
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11px] font-black text-white shadow" style={{ background: def.tint[2] }}>
            {LEVEL_NAMES[level]}
          </span>
        )}
      </div>
      <p className="mt-2 font-display font-bold">{def.name}</p>
      <p className="text-xs text-ink-soft">{done ? `all ${max} levels done!` : `${value} / ${next} ${def.unit}`}</p>
      {!done && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
          <div className="h-full rounded-full" style={{ width: `${progress * 100}%`, background: `linear-gradient(90deg, ${def.tint[1]}, ${def.tint[2]})` }} />
        </div>
      )}
    </div>
  );
}

function StreakCalendar({ xp, frozen }: { xp: Record<string, number>; frozen: string[] }) {
  const today = dayKey();
  const start = addDays(today, -weekdayIndex(today) - 28);
  const weeks = Array.from({ length: 5 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  const max = Math.max(60, ...Object.values(xp));
  return (
    <section className="hf-panel p-6">
      <h2 className="font-display text-xl font-bold">streak calendar</h2>
      <p className="text-sm text-ink-soft">the last five weeks. warmer means more xp that day.</p>
      <div className="mt-4 grid grid-cols-[auto_1fr] gap-x-3">
        <div className="grid grid-rows-5 gap-1.5 text-[10px] font-semibold text-ink-faint">
          {weeks.map((w) => (
            <span key={w[0]} className="flex h-9 items-center">
              {shortDate(w[0])}
            </span>
          ))}
        </div>
        <div className="grid grid-rows-5 gap-1.5">
          {weeks.map((w) => (
            <div key={w[0]} className="grid grid-cols-7 gap-1.5">
              {w.map((d) => {
                const v = xp[d];
                const active = (v ?? -1) >= 0;
                const ice = frozen.includes(d);
                const heat = active ? Math.max(0.25, Math.min(1, (v ?? 0) / max)) : 0;
                return (
                  <span
                    key={d}
                    title={`${shortDate(d)}: ${active ? `${v} xp` : ice ? "frozen" : "no signing"}`}
                    className={`grid h-9 place-items-center rounded-xl text-xs ${d === today ? "ring-2 ring-ink/70 ring-offset-1" : ""} ${d > today ? "border-2 border-dashed border-ink/10" : ""}`}
                    style={{
                      background: active ? `rgba(255, ${Math.round(170 - heat * 90)}, ${Math.round(90 - heat * 40)}, ${0.3 + heat * 0.7})` : ice ? "#dff4ff" : d > today ? "transparent" : "#f1eff6",
                      boxShadow: active ? "inset 0 -3px 0 rgba(160,60,20,0.18)" : undefined,
                    }}
                  >
                    {ice ? "🧊" : active && heat > 0.7 ? "🔥" : ""}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <span />
        <div className="mt-2 grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold text-ink-faint">
          {weekdayLabels().map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function XpBars({ xp }: { xp: Record<string, number> }) {
  const today = dayKey();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const values = days.map((d) => Math.max(0, xp[d] ?? 0));
  const max = Math.max(50, ...values);
  const total = values.reduce((a, b) => a + b, 0);
  return (
    <section className="hf-panel flex flex-col p-6">
      <h2 className="font-display text-xl font-bold">xp, last two weeks</h2>
      <p className="text-sm text-ink-soft">{total} xp in total, about {Math.round(total / 14)} a day.</p>
      <div className="mt-4 flex flex-1 items-end gap-1.5" style={{ minHeight: 180 }}>
        {days.map((d, i) => {
          const v = values[i];
          return (
            <div key={d} className="group flex flex-1 flex-col items-center gap-1">
              <span className="text-[10px] font-bold tabular-nums text-ink-faint opacity-0 transition group-hover:opacity-100">{v}</span>
              <div
                className="w-full rounded-t-xl rounded-b-md transition-[height] duration-700"
                style={{
                  height: `${Math.max(4, (v / max) * 150)}px`,
                  background: d === today ? "linear-gradient(180deg,#ffb36b,#f2508a)" : "linear-gradient(180deg,#c3c8ff,#7b83f0)",
                  boxShadow: "inset 0 2px 0 rgba(255,255,255,0.5)",
                }}
              />
              <span className="text-[10px] text-ink-faint">{weekdayLabels()[weekdayIndex(d)][0]}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Record({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="hf-panel flex items-center gap-4 p-5">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface-muted text-3xl">{icon}</span>
      <div>
        <p className="font-display text-2xl font-bold">{value}</p>
        <p className="text-xs text-ink-faint">{label}</p>
      </div>
    </div>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(soundOn()), []);
  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={() => {
        setSound(!on);
        setOn(!on);
      }}
      aria-pressed={on}
    >
      {on ? "🔊 sounds on" : "🔇 sounds off"}
    </Button>
  );
}
