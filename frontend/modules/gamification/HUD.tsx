"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { addDays, dayKey, weekdayLabels, weekdayIndex } from "@/lib/dates";
import { useMounted } from "@/lib/journey";
import { useSignLanguage } from "@/lib/sign-language";
import { MAX_FREEZES, streakFrom, useWallet } from "@/lib/rewards";
import { useAppStore } from "@/lib/store";
import { TodayChip } from "@/modules/goals/TodayChip";

export function HUD() {
  // the header sits outside the page that rebuilds on a language switch
  useSignLanguage((s) => s.lang);
  const summary = useAppStore((s) => s.summary);
  const wallet = useWallet();
  const mounted = useMounted();

  const streak = mounted ? streakFrom(summary?.xp_by_day, wallet.frozenDays, summary?.current_streak ?? 0) : 0;
  const level = summary?.level ?? 0;
  const xpInto = summary?.xp_into_level ?? 0;
  const xpTo = summary?.xp_to_next_level ?? 50;

  return (
    <div className="flex items-center gap-1.5 text-sm md:gap-2">
      <TodayChip />
      <BoostChip until={mounted ? wallet.boostUntil : 0} />
      <StreakChip streak={streak} xpByDay={summary?.xp_by_day} frozen={wallet.frozenDays} freezes={mounted ? wallet.freezes : 0} />
      <CoinsChip coins={mounted ? wallet.coins : 0} />
      <LevelRing level={level} into={xpInto} to={xpTo} />
    </div>
  );
}

function StreakChip({
  streak,
  xpByDay,
  frozen,
  freezes,
}: {
  streak: number;
  xpByDay: Record<string, number> | undefined;
  frozen: string[];
  freezes: number;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const today = dayKey();
  const doneToday = (xpByDay?.[today] ?? -1) >= 0;
  const late = new Date().getHours() >= 18;
  const atRisk = streak > 0 && !doneToday && late;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  const monday = addDays(today, -weekdayIndex(today));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        data-tour="streak"
        className={`hf-chip hf-chip-flame ${streak > 0 ? "is-lit" : ""} ${atRisk ? "is-risk" : ""}`}
        aria-label={`streak ${streak} days${atRisk ? ", sign today to keep it" : ""}`}
      >
        <span className="hf-flame" aria-hidden>
          <Icon name="flame" size={18} />
        </span>
        <span className="tabular-nums font-bold">{streak}</span>
      </button>
      {open && (
        <div className="hf-mega hf-pop !left-auto right-0 !w-[19rem]">
          <p className="font-display text-lg font-bold leading-tight">
            {streak > 0 ? `${streak} day streak` : "start a streak today"}
          </p>
          <p className="mt-0.5 text-xs text-ink-soft">
            {doneToday ? "today's done. see you tomorrow!" : atRisk ? "sign something before midnight to keep it going." : "one sign today keeps the flame lit."}
          </p>
          <ol className="mt-3 grid grid-cols-7 gap-1">
            {weekdayLabels().map((w, i) => {
              const d = addDays(monday, i);
              const lit = (xpByDay?.[d] ?? -1) >= 0;
              const ice = frozen.includes(d);
              const future = d > today;
              return (
                <li key={w} className="flex flex-col items-center gap-1">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl text-base ${
                      lit ? "bg-gradient-to-b from-[#ffd25e] to-[#ff8a4c] text-white shadow-[0_3px_0_#d9692f]" : ice ? "bg-[#dff4ff] shadow-[0_3px_0_#a9d8f2]" : future ? "border-2 border-dashed border-ink/10" : "bg-surface-muted"
                    } ${d === today ? "ring-2 ring-ink/70 ring-offset-2" : ""}`}
                  >
                    {lit ? <Icon name="flame" size={16} /> : ice ? "🧊" : ""}
                  </span>
                  <span className="text-[10px] font-semibold text-ink-faint">{w[0]}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#eef8ff] px-3 py-2 text-xs">
            <span>
              🧊 <b>{freezes}</b> of {MAX_FREEZES} streak freezes
            </span>
            <Link href="/shop" className="font-bold text-[#2b6f9e] hover:underline">
              get more
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function CoinsChip({ coins }: { coins: number }) {
  const [bump, setBump] = useState(false);
  const prev = useRef(coins);
  useEffect(() => {
    if (coins > prev.current) {
      setBump(true);
      const t = window.setTimeout(() => setBump(false), 600);
      prev.current = coins;
      return () => window.clearTimeout(t);
    }
    prev.current = coins;
  }, [coins]);
  return (
    <Link href="/shop" data-tour="coins" className={`hf-chip hf-chip-coin !hidden sm:!inline-flex ${bump ? "is-bump" : ""}`} aria-label={`${coins} fives, open the shop`} title="fives: spend them in the shop">
      <span className="hf-coin" aria-hidden>
        ✋
      </span>
      <span className="tabular-nums font-bold">{coins}</span>
    </Link>
  );
}

function LevelRing({ level, into, to }: { level: number; into: number; to: number }) {
  const pct = Math.min(1, into / Math.max(1, to));
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <Link href="/me" className="hf-level hidden sm:grid" title={`level ${level}: ${into} of ${to} xp to the next`} aria-label={`level ${level}, ${into} of ${to} xp`}>
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden className="-rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" stroke="rgba(23,21,43,0.08)" strokeWidth="4.5" />
        <circle cx="20" cy="20" r={r} fill="none" stroke="url(#hf-lvl)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="transition-[stroke-dashoffset] duration-700" />
        <defs>
          <linearGradient id="hf-lvl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd25e" />
            <stop offset="0.5" stopColor="#ff7a59" />
            <stop offset="1" stopColor="#f2689f" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-sm font-bold">{level}</span>
    </Link>
  );
}

function BoostChip({ until }: { until: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [until]);
  const left = until - now;
  if (left <= 0) return null;
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return (
    <span className="hf-chip hf-chip-boost" title="double xp is on">
      <Icon name="bolt" size={16} />
      <span className="tabular-nums font-bold">
        {m}:{String(s).padStart(2, "0")}
      </span>
    </span>
  );
}
