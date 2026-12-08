"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/Button";
import { useMounted } from "@/lib/journey";
import { MAX_FREEZES, SHOP, useRewards, useWallet, type ShopItem } from "@/lib/rewards";
import { play } from "@/lib/sfx";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";

export default function ShopPage() {
  const mounted = useMounted();
  const wallet = useWallet();
  const coins = mounted ? wallet.coins : 0;
  const [note, setNote] = useState<string | null>(null);

  const buy = (item: ShopItem) => {
    const r = useRewards.getState().buy(item.id);
    if (r === "ok") {
      play("coin");
      setNote(item.kind === "look" ? `${item.name} is yours, and hiffy is wearing it.` : `${item.name} added.`);
    } else if (r === "poor") {
      play("wrong");
      setNote(`you need ${item.price - coins} more fives for that one.`);
    } else if (r === "full") setNote(`you're holding the most streak freezes you can (${MAX_FREEZES}).`);
    else setNote("you already have that one.");
  };

  const powers = SHOP.filter((i) => i.kind === "power");
  const looks = SHOP.filter((i) => i.kind === "look");

  return (
    <div className="container-page flex flex-col gap-10 py-10">
      <header className="hf-tile relative overflow-hidden p-8 md:p-10" style={{ "--tile-a": "#fffaf0", "--tile-b": "#fff0cc", "--tile-edge": "#f0c46a" } as React.CSSProperties}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,210,94,0.6),transparent_65%)]" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-bold text-[#9a6400]">the shop</p>
            <h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">spend your fives.</h1>
            <p className="mt-2 text-ink-soft">
              you earn fives ✋ for every sign you land, every quest, every chest and every badge. nothing here costs real money, ever.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <BuddyFigure size={96} act="clap" face="happy" skin={mounted ? wallet.skin : null} wear={null} />
            <div className="rounded-3xl bg-white/85 px-6 py-4 text-center shadow-soft">
              <p className="flex items-center justify-center gap-2 font-display text-4xl font-bold tabular-nums">
                <span className="hf-coin !h-9 !w-9 !text-lg">✋</span>
                {coins}
              </p>
              <p className="text-xs text-ink-faint">fives to spend</p>
            </div>
          </div>
        </div>
      </header>

      {note && (
        <p role="status" className="hf-pop -mt-4 self-start rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
          {note}
        </p>
      )}

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">power-ups</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {powers.map((item) => (
            <ItemCard key={item.id} item={item} coins={coins} onBuy={() => buy(item)} extra={item.id === "freeze" ? `you have ${mounted ? wallet.freezes : 0} of ${MAX_FREEZES}` : mounted && wallet.boostUntil > Date.now() ? "running now, buying more adds time" : undefined} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">looks</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((item) => {
            const owned = mounted && wallet.owned.includes(item.id);
            const wearing = mounted && (wallet.skin === item.id || wallet.confetti === item.id);
            return (
              <div key={item.id} className="hf-panel flex flex-col items-center gap-3 p-6 text-center" data-press>
                <div className="grid h-28 place-items-center">
                  {item.id.startsWith("hiffy-") ? (
                    <BuddyFigure size={100} act={wearing ? "dance" : "idle"} face="happy" skin={item.id} />
                  ) : (
                    <span className="text-6xl">{item.icon}</span>
                  )}
                </div>
                <p className="font-display text-lg font-bold">{item.name}</p>
                <p className="text-sm text-ink-soft">{item.blurb}</p>
                {owned ? (
                  <Button
                    size="sm"
                    variant={wearing ? "soft" : "ghost"}
                    onClick={() => useRewards.getState().wear(wearing ? null : item.id, item.id.startsWith("hiffy-") ? "skin" : "confetti")}
                  >
                    {wearing ? "wearing it ✓ (take off)" : "wear it"}
                  </Button>
                ) : (
                  <Button size="sm" variant={coins >= item.price ? "primary" : "ghost"} onClick={() => buy(item)}>
                    ✋ {item.price}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="hf-panel p-6">
          <h2 className="font-display text-xl font-bold">recent fives</h2>
          <ul className="mt-3 flex flex-col divide-y divide-ink/5">
            {(mounted ? wallet.ledger : []).slice(0, 8).map((l) => (
              <li key={l.at + l.why} className="flex items-center justify-between py-2 text-sm">
                <span className="text-ink-soft">{l.why}</span>
                <span className={`font-bold tabular-nums ${l.amount > 0 ? "text-[#1f7a5c]" : "text-[#b0306a]"}`}>
                  {l.amount > 0 ? "+" : ""}
                  {l.amount}
                </span>
              </li>
            ))}
            {mounted && wallet.ledger.length === 0 && <li className="py-3 text-sm text-ink-faint">nothing yet. land a sign to earn your first fives.</li>}
          </ul>
        </div>
        <div className="hf-panel flex flex-col justify-between gap-4 p-6">
          <div>
            <h2 className="font-display text-xl font-bold">ways to earn</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {[
                ["✋", "every 10 xp", "1"],
                ["🎯", "daily quest", "15"],
                ["🎁", "daily chest", "10–35"],
                ["⭐", "a new star", "2"],
                ["⚡", "perfect quiz", "15"],
                ["🏆", "top 3 in league", "30+"],
              ].map(([i, label, n]) => (
                <li key={label} className="flex items-center gap-2 rounded-2xl bg-surface-muted/70 px-3 py-2">
                  <span>{i}</span>
                  <span className="flex-1 text-ink-soft">{label}</span>
                  <b>{n}</b>
                </li>
              ))}
            </ul>
          </div>
          <Button as={Link} href="/quests" variant="ghost">
            see today&apos;s quests
          </Button>
        </div>
      </section>
    </div>
  );
}

function ItemCard({ item, coins, onBuy, extra }: { item: ShopItem; coins: number; onBuy: () => void; extra?: string }) {
  return (
    <div className="hf-panel flex items-center gap-5 p-6" data-press>
      <span
        className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl text-4xl shadow-[inset_0_-4px_0_rgba(23,21,43,0.08),0_6px_0_rgba(61,63,143,0.1)]"
        style={{ background: item.id === "freeze" ? "linear-gradient(150deg,#e6f6ff,#a9d8f2)" : "linear-gradient(150deg,#fff6c2,#ffd25e)" }}
      >
        {item.icon}
      </span>
      <div className="flex-1">
        <p className="font-display text-lg font-bold">{item.name}</p>
        <p className="text-sm text-ink-soft">{item.blurb}</p>
        {extra && <p className="mt-1 text-xs font-semibold text-ink-faint">{extra}</p>}
      </div>
      <Button size="sm" variant={coins >= item.price ? "primary" : "ghost"} onClick={onBuy}>
        ✋ {item.price}
      </Button>
    </div>
  );
}
