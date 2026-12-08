"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { TierBadge } from "@/components/game/TierBadge";
import { dayKey } from "@/lib/dates";
import { useMounted } from "@/lib/journey";
import { LEAGUE_TIERS, leagueTable, msToWeekEnd, useWallet, weekOf, weekXp } from "@/lib/rewards";
import { selectCurrentProfile, useAppStore } from "@/lib/store";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { AVATAR_BG, initialOf } from "@/modules/profile/avatar";
import { fetchProgress } from "@/services/api";

const PROMOTE = 5;
const DROP = 4;

export default function LeaguesPage() {
  const mounted = useMounted();
  const summary = useAppStore((s) => s.summary);
  const me = useAppStore(selectCurrentProfile);
  const profiles = useAppStore((s) => s.profiles);
  const wallet = useWallet();
  const [tab, setTab] = useState<"league" | "family">("league");
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const week = weekOf(dayKey(now));
  const tier = mounted ? wallet.tier : 0;
  const myXp = mounted ? weekXp(summary?.xp_by_day, wallet.bonusXpByDay, week) : 0;
  const table = useMemo(() => leagueTable(week, tier, { name: me?.display_name ?? "you", xp: myXp }, now), [week, tier, me?.display_name, myXp, now]);
  const myRank = table.findIndex((r) => r.you) + 1;
  const left = msToWeekEnd(now);
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const t = LEAGUE_TIERS[tier];
  const above = myRank > 1 ? table[myRank - 2] : null;

  // the family board uses everyone's real numbers
  const family = useQueries({
    queries: profiles.map((p) => ({ queryKey: ["progress", p.id], queryFn: () => fetchProgress(p.id), staleTime: 60_000 })),
  });
  const familyRows = profiles
    .map((p, i) => {
      const s = family[i]?.data?.summary;
      return { profile: p, week: weekXp(s?.xp_by_day, {}, week), total: s?.total_xp ?? 0, streak: s?.current_streak ?? 0 };
    })
    .sort((a, b) => b.week - a.week || b.total - a.total);

  return (
    <div className="container-page flex flex-col gap-8 py-10">
      <header
        className="hf-tile relative overflow-hidden p-7 md:p-10"
        style={{ "--tile-a": "#fffdf9", "--tile-b": `${t.color}33`, "--tile-edge": `${t.color}66` } as React.CSSProperties}
      >
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full blur-3xl" style={{ background: t.glow }} aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="hf-bob" style={{ animationDuration: "5s" }}>
              <TierBadge tier={tier} size={112} />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: tier === 6 ? "#3d3f8f" : "#9e3218" }}>
                this week
              </p>
              <h1 className="font-display text-4xl font-bold leading-none md:text-5xl">{`${t.name} league`}</h1>
              <p className="mt-2 text-ink-soft">
                top {PROMOTE} move up to {LEAGUE_TIERS[Math.min(6, tier + 1)].name}. ends in{" "}
                <b className="text-ink">
                  {days}d {hours}h
                </b>
                .
              </p>
            </div>
          </div>
          <div className="flex items-end gap-3">
            <div className="rounded-3xl bg-white/80 px-5 py-3 text-center shadow-soft">
              <p className="font-display text-3xl font-bold">#{myRank}</p>
              <p className="text-xs text-ink-faint">your place</p>
            </div>
            <div className="rounded-3xl bg-white/80 px-5 py-3 text-center shadow-soft">
              <p className="font-display text-3xl font-bold">{myXp}</p>
              <p className="text-xs text-ink-faint">xp this week</p>
            </div>
          </div>
        </div>

        {/* the ladder of tiers */}
        <ol className="relative mt-8 flex items-end gap-2 overflow-x-auto pb-1">
          {LEAGUE_TIERS.map((lt, i) => (
            <li key={lt.name} className={`flex min-w-[64px] flex-1 flex-col items-center gap-1 ${i === tier ? "" : "opacity-70"}`}>
              <div className={i === tier ? "scale-110" : ""}>
                <TierBadge tier={i} size={i === tier ? 56 : 44} locked={i > tier} />
              </div>
              <span className={`text-xs ${i === tier ? "font-bold text-ink" : "text-ink-faint"}`}>{lt.name}</span>
            </li>
          ))}
        </ol>
      </header>

      {mounted && wallet.lastResult && wallet.lastResult.moved !== 0 && (
        <div className="hf-panel flex items-center gap-4 p-5">
          <BuddyFigure size={64} act={wallet.lastResult.moved > 0 ? "dance" : "wave"} face="happy" />
          <p className="text-ink-soft">
            last week you finished <b className="text-ink">#{wallet.lastResult.rank}</b>
            {wallet.lastResult.moved > 0 ? ` and moved up to ${t.name}. look at you go!` : `, so this week is in ${t.name}. plenty of time to climb back.`}
          </p>
        </div>
      )}

      <div role="tablist" className="inline-flex self-start rounded-full bg-white/80 p-1 shadow-soft ring-1 ring-ink/5">
        {(["league", "family"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-ink text-white shadow-soft" : "text-ink-soft hover:text-ink"}`}
          >
            {k === "league" ? "🏆 weekly league" : "🏠 family board"}
          </button>
        ))}
      </div>

      {tab === "league" ? (
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <ol className="hf-panel flex flex-col gap-1 p-3 md:p-4">
            {table.map((row, i) => {
              const rank = i + 1;
              const up = rank <= PROMOTE;
              const down = rank > table.length - DROP;
              return (
                <li key={row.id}>
                  {rank === PROMOTE + 1 && <ZoneLine label="promotion zone above" tone="mint" />}
                  {rank === table.length - DROP + 1 && <ZoneLine label="drop zone below" tone="rose" />}
                  <div
                    className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition ${
                      row.you ? "bg-gradient-to-r from-[#fff1e6] to-[#ffe6f0] shadow-[inset_0_0_0_2px_rgba(242,80,138,0.35)]" : "hover:bg-surface-muted/60"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl font-display text-sm font-bold ${
                        rank === 1 ? "bg-[#ffd25e] text-[#5b3d00]" : rank === 2 ? "bg-[#e3e1ec]" : rank === 3 ? "bg-[#ffc9a8]" : up ? "text-[#1f7a5c]" : down ? "text-[#b0306a]" : "text-ink-faint"
                      }`}
                    >
                      {rank}
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-ink" style={{ background: row.you ? "linear-gradient(135deg,#ffb36b,#f2508a)" : row.colour, color: row.you ? "#fff" : undefined }}>
                      {row.name[0]?.toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-semibold">
                      {row.name}
                      {row.you && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">you</span>}
                      {!row.you && <span className="ml-2 text-xs font-normal text-ink-faint">practice buddy</span>}
                    </span>
                    <span className="font-display font-bold tabular-nums">{row.xp} xp</span>
                  </div>
                </li>
              );
            })}
          </ol>
          <aside className="flex flex-col gap-4">
            <div className="hf-panel flex flex-col gap-3 p-5">
              <p className="font-display text-lg font-bold">
                {myRank === 1 ? "you're on top!" : above ? `${above.xp - myXp + 1} xp to pass ${above.name}` : ""}
              </p>
              <p className="text-sm text-ink-soft">every clean sign is 10 xp, 30 if it's spotless. a lesson adds 50 more.</p>
              <Button as={Link} href="/learn">
                earn xp on my path
              </Button>
              <Button as={Link} href="/shop" variant="ghost">
                ⚡ get a double-xp boost
              </Button>
            </div>
            <div className="rounded-3xl border-2 border-dashed border-ink/10 p-5 text-sm text-ink-soft">
              <b className="text-ink">who are these people?</b>{" "}leagues fill up with practice buddies who keep a pace
              that suits your tier, so there&apos;s always someone to chase. the family board shows real people.
            </div>
          </aside>
        </section>
      ) : (
        <section className="hf-panel p-3 md:p-4">
          <ol className="flex flex-col gap-1">
            {familyRows.map((r, i) => (
              <li key={r.profile.id} className={`flex items-center gap-3 rounded-2xl px-3 py-3 ${r.profile.id === me?.id ? "bg-gradient-to-r from-[#fff1e6] to-[#ffe6f0]" : ""}`}>
                <span className="w-6 text-center font-display font-bold text-ink-faint">{i + 1}</span>
                <span className={`grid h-10 w-10 place-items-center rounded-full font-bold text-ink ${AVATAR_BG[r.profile.avatar]}`}>{initialOf(r.profile.display_name)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{r.profile.display_name}</span>
                  <span className="block text-xs text-ink-faint">
                    {r.total} xp all time · 🔥 {r.streak}
                  </span>
                </span>
                <span className="font-display font-bold tabular-nums">{r.week} xp</span>
              </li>
            ))}
          </ol>
          <p className="px-3 pb-2 pt-4 text-xs text-ink-faint">this week&apos;s xp for everyone on this account.</p>
        </section>
      )}
    </div>
  );
}

function ZoneLine({ label, tone }: { label: string; tone: "mint" | "rose" }) {
  return (
    <div className={`my-1.5 flex items-center gap-2 px-3 text-[11px] font-bold ${tone === "mint" ? "text-[#1f7a5c]" : "text-[#b0306a]"}`}>
      <span className={`h-0.5 flex-1 rounded-full ${tone === "mint" ? "bg-[#9fe3cb]" : "bg-[#ffc1da]"}`} />
      {tone === "mint" ? "▲" : "▼"} {label}
      <span className={`h-0.5 flex-1 rounded-full ${tone === "mint" ? "bg-[#9fe3cb]" : "bg-[#ffc1da]"}`} />
    </div>
  );
}
