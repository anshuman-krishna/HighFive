"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/Button";
import { familyQuest, monthlyChallenge, weeklyChallenge, xpIn } from "@/lib/challenges";
import { dayKey } from "@/lib/dates";
import { useMounted } from "@/lib/journey";
import { chestFor, useRewards, useWallet } from "@/lib/rewards";
import { play } from "@/lib/sfx";
import { useAppStore } from "@/lib/store";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { DailyQuests } from "@/modules/path/DailyQuests";
import { fetchProgress } from "@/services/api";

export default function QuestsPage() {
  const mounted = useMounted();
  const today = dayKey();
  const summary = useAppStore((s) => s.summary);
  const profiles = useAppStore((s) => s.profiles);
  const wallet = useWallet();
  const xp = summary?.xp_by_day;

  const weekly = weeklyChallenge(today);
  const weeklyNow = weekly.read({ xpByDay: xp, starsGainedThisWeek: 0, lessonsThisWeek: 0 }, weekly.week);
  const monthly = monthlyChallenge(today);
  const monthlyNow = monthly.read(xp);
  const fq = familyQuest(today);

  const family = useQueries({
    queries: profiles.map((p) => ({ queryKey: ["progress", p.id], queryFn: () => fetchProgress(p.id), staleTime: 60_000 })),
  });
  const familyXp = family.reduce((sum, q) => sum + xpIn(q.data?.summary?.xp_by_day, fq.week, 7), 0);

  const claimed = (key: string) => mounted && wallet.claimedChallenges.includes(key);

  return (
    <div className="container-page flex flex-col gap-8 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-bold text-[#b0306a]">quests & challenges</p>
        <h1 className="font-display text-4xl font-bold md:text-5xl">something to aim for, every day.</h1>
        <p className="max-w-2xl text-ink-soft">
          three quests a day, one challenge a week, a badge a month and a quest the whole family shares. every one pays out in fives ✋.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ChestCard opened={mounted && wallet.chestDay === today} />
        <DailyQuests />
      </div>

      <section className="grid gap-6 md:grid-cols-3">
        <ChallengeCard
          kicker="this week"
          icon={weekly.icon}
          title={weekly.title}
          blurb={weekly.blurb}
          now={weeklyNow}
          goal={weekly.goal}
          reward={weekly.reward}
          claimed={claimed(weekly.key)}
          onClaim={() => useRewards.getState().claimChallenge(weekly.key, weekly.reward, `weekly: ${weekly.title}`)}
          tint={["#fff6c2", "#ffd25e"]}
        />
        <ChallengeCard
          kicker={`${monthly.daysLeft} days left`}
          icon={monthly.icon}
          title={monthly.title}
          blurb={monthly.blurb}
          now={monthlyNow}
          goal={monthly.goal}
          reward={monthly.reward}
          claimed={claimed(monthly.key)}
          onClaim={() => useRewards.getState().claimChallenge(monthly.key, monthly.reward, monthly.title)}
          tint={["#e4e6ff", "#a9b0ff"]}
        />
        <ChallengeCard
          kicker="everyone together"
          icon="🏠"
          title={fq.title}
          blurb={`${profiles.length} people on this account. every sign anyone lands counts.`}
          now={familyXp}
          goal={fq.goal}
          reward={fq.reward}
          claimed={claimed(fq.key)}
          onClaim={() => useRewards.getState().claimChallenge(fq.key, fq.reward, "family quest")}
          tint={["#d9f6ea", "#6fd3b0"]}
        />
      </section>

      <section className="hf-panel flex flex-col items-center gap-4 p-8 text-center md:flex-row md:text-left">
        <BuddyFigure size={88} act="clap" face="happy" />
        <div className="flex-1">
          <p className="font-display text-xl font-bold">fives are for spending.</p>
          <p className="text-ink-soft">streak freezes, double-xp boosts and new looks for hiffy are waiting in the shop.</p>
        </div>
        <Button as={Link} href="/shop" variant="accent">
          open the shop
        </Button>
      </section>
    </div>
  );
}

function ChestCard({ opened }: { opened: boolean }) {
  const [burst, setBurst] = useState<number | null>(null);
  const amount = chestFor(dayKey());
  const open = () => {
    const got = useRewards.getState().openChest();
    if (got) {
      setBurst(got);
      play("fanfare");
      useAppStore.getState().triggerConfetti();
    }
  };
  const isOpen = opened || burst != null;
  return (
    <div className="hf-tile relative flex flex-col items-center justify-center gap-4 overflow-hidden p-8 text-center" style={{ "--tile-a": "#fff8e6", "--tile-b": "#ffe9c2", "--tile-edge": "#f0c46a" } as React.CSSProperties}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,226,122,0.7),transparent_60%)]" aria-hidden />
      <button
        type="button"
        onClick={open}
        disabled={isOpen}
        className={`hf-chest relative ${isOpen ? "is-open" : ""}`}
        aria-label={isOpen ? "today's chest is open" : "open today's chest"}
        data-sparkle
      >
        <span className="hf-chest-lid" />
        <span className="hf-chest-body">
          <span className="hf-chest-lock" />
        </span>
        {isOpen && <span className="hf-chest-glow" />}
      </button>
      <div className="relative">
        <p className="font-display text-2xl font-bold">{isOpen ? `+${burst ?? amount} fives!` : "today's chest"}</p>
        <p className="text-sm text-ink-soft">{isOpen ? "a new chest turns up tomorrow morning." : "one free chest a day. what's inside?"}</p>
      </div>
    </div>
  );
}

function ChallengeCard({
  kicker,
  icon,
  title,
  blurb,
  now,
  goal,
  reward,
  claimed,
  onClaim,
  tint,
}: {
  kicker: string;
  icon: string;
  title: string;
  blurb: string;
  now: number;
  goal: number;
  reward: number;
  claimed: boolean;
  onClaim: () => void;
  tint: [string, string];
}) {
  const pct = Math.min(1, now / goal);
  const ready = now >= goal && !claimed;
  return (
    <div className="hf-panel flex flex-col gap-4 p-6" data-press>
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl text-3xl shadow-[inset_0_-3px_0_rgba(23,21,43,0.08)]" style={{ background: `linear-gradient(150deg, ${tint[0]}, ${tint[1]})` }}>
          {icon}
        </span>
        <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-ink-soft">{kicker}</span>
      </div>
      <div>
        <p className="font-display text-xl font-bold leading-tight">{title}</p>
        <p className="mt-1 text-sm text-ink-soft">{blurb}</p>
      </div>
      <div>
        <div className="h-3 overflow-hidden rounded-full bg-surface-muted shadow-[inset_0_1px_2px_rgba(23,21,43,0.12)]">
          <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct * 100}%`, background: `linear-gradient(90deg, ${tint[1]}, ${tint[0]})` }} />
        </div>
        <p className="mt-1.5 flex justify-between text-xs text-ink-faint">
          <span className="tabular-nums">
            {Math.min(now, goal)} / {goal}
          </span>
          <span>+{reward} ✋</span>
        </p>
      </div>
      {claimed ? (
        <span className="rounded-2xl bg-[#e8f8f1] py-2.5 text-center text-sm font-bold text-[#1f7a5c]">claimed ✓</span>
      ) : (
        <Button size="sm" variant={ready ? "primary" : "ghost"} disabled={!ready} onClick={onClaim}>
          {ready ? `claim ${reward} fives` : "keep going"}
        </Button>
      )}
    </div>
  );
}
