"use client";

import Link from "next/link";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { Button } from "@/components/Button";
import { HandGlyph, TINTS, type Tint } from "@/components/depth/Squircle3D";
import { starsFor, useMyMastery, type Mastery } from "@/lib/journey";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { SIGN_CATEGORIES, signTitle } from "@/modules/mirror/signs";

const CATEGORY_TINT: Tint[] = ["coral", "mint", "lilac", "sun", "peri", "coral", "mint", "lilac"];

export default function StickersPage() {
  const mastery = useMyMastery();
  const all = [...new Set(SIGN_CATEGORIES.flatMap((c) => c.ids))];
  const found = all.filter((id) => starsFor(mastery[id]) > 0).length;
  const shiny = all.filter((id) => starsFor(mastery[id]) === 3).length;
  const pct = Math.round((found / all.length) * 100);

  return (
    <div className="container-page flex flex-col gap-10 py-12">
      <header className="hf-panel relative overflow-hidden p-8 md:p-10">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-accent-sun/40 blur-3xl" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-brand-700">sticker book</p>
            <h1 className="mt-2 font-display text-4xl font-bold leading-tight md:text-5xl">every sign you land becomes a sticker.</h1>
            <p className="mt-3 text-ink-soft">
              land a sign once to collect it. land it really cleanly and it turns shiny. stickers come from lessons,
              practice and simon says.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button as={Link} href="/mirror">
                go collect some
              </Button>
              <Button as={Link} href="/learn" variant="ghost">
                back to my path
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <ProgressRing pct={pct} />
            <dl className="flex flex-col gap-2">
              <div>
                <dd className="font-display text-2xl font-bold">
                  {found}/{all.length}
                </dd>
                <dt className="text-xs text-ink-faint">collected</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-bold">{shiny}</dd>
                <dt className="text-xs text-ink-faint">shiny ones</dt>
              </div>
            </dl>
          </div>
        </div>
      </header>

      {SIGN_CATEGORIES.map((c, i) => {
        const have = c.ids.filter((id) => starsFor(mastery[id]) > 0).length;
        return (
          <section key={c.id} aria-labelledby={`cat-${c.id}`}>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 id={`cat-${c.id}`} className="font-display text-2xl font-bold">
                  {c.label}
                </h2>
                <p className="text-sm text-ink-soft">{c.blurb}</p>
              </div>
              <span className="shrink-0 rounded-full bg-white/80 px-3 py-1 text-sm font-semibold shadow-soft">
                {have}/{c.ids.length}
              </span>
            </div>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {c.ids.map((id) => (
                <li key={id}>
                  <Sticker id={id} mastery={mastery[id]} tint={CATEGORY_TINT[i % CATEGORY_TINT.length]} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <div className="flex items-center justify-center gap-3 pb-6 text-sm text-ink-soft">
        <BuddyFigure size={48} act="wave" face="happy" />
        hiffy keeps the ones you&apos;ve found safe on this device.
      </div>
    </div>
  );
}

function Sticker({ id, mastery, tint }: { id: string; mastery: Mastery | undefined; tint: Tint }) {
  const stars = starsFor(mastery);
  const c = TINTS[tint];
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };

  return (
    <div
      className="hf-sticker-wrap"
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      title={stars ? `${signTitle(id)}: ${stars} star${stars === 1 ? "" : "s"}` : `${signTitle(id)}: not found yet`}
    >
      <div
        className={`hf-sticker ${stars === 0 ? "hf-sticker-empty" : ""} ${stars === 3 ? "hf-sticker-shiny" : ""}`}
        style={
          {
            "--rx": `${-tilt.y * 12}deg`,
            "--ry": `${tilt.x * 14}deg`,
            "--mx": `${(tilt.x + 1) * 50}%`,
            "--my": `${(tilt.y + 1) * 50}%`,
            background: stars ? `linear-gradient(160deg, ${c.jelly[0]}, ${c.jelly[1]})` : undefined,
          } as CSSProperties
        }
      >
        <span className="block h-[62%] w-[62%]">
          <HandGlyph sign={id} stroke={stars ? "#ffffff" : "rgba(23,21,43,0.18)"} dot={stars ? "#ffffff" : "rgba(23,21,43,0.2)"} width={3.4} />
        </span>
        <span className="hf-sticker-name">{stars ? signTitle(id) : "?"}</span>
        {stars > 0 && (
          <span className="hf-sticker-stars" aria-hidden>
            {"★".repeat(stars)}
          </span>
        )}
      </div>
    </div>
  );
}

function ProgressRing({ pct }: { pct: number }) {
  const r = 46;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative grid h-32 w-32 place-items-center">
      <svg width="128" height="128" viewBox="0 0 128 128" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(23,21,43,0.08)" strokeWidth="12" />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke="url(#hf-sticker-ring)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
        />
        <defs>
          <linearGradient id="hf-sticker-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd25e" />
            <stop offset="1" stopColor="#ff7049" />
          </linearGradient>
        </defs>
      </svg>
      <span className="font-display text-2xl font-bold">{pct}%</span>
    </div>
  );
}
