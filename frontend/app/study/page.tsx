"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/Button";
import { useAppStore } from "@/lib/store";
import { fetchStudyStats } from "@/services/api";
import { STUDY_DECKS, type StudyDeck } from "@/modules/study/deck";
import { HandDiagram } from "@/modules/study/HandDiagram";
import { deckProgress, loadStudyState, type StudyState } from "@/modules/study/srs";

export default function StudyPage() {
  const profileId = useAppStore((s) => s.currentProfileId);

  const [srs, setSrs] = useState<StudyState | null>(null);
  useEffect(() => {
    setSrs(loadStudyState(profileId));
  }, [profileId]);

  const statsQuery = useQuery({
    queryKey: ["study-stats", profileId],
    queryFn: () => (profileId ? fetchStudyStats(profileId) : Promise.resolve(null)),
    enabled: Boolean(profileId),
  });

  return (
    <div className="container-page flex flex-col gap-12 py-12">
      <Hero stats={statsQuery.data ?? null} />
      <DeckGrid srs={srs} />
      <HowItWorks />
    </div>
  );
}

const TOTAL_CARDS = STUDY_DECKS.reduce((sum, deck) => sum + deck.cards.length, 0);

function Hero({ stats }: { stats: { total_sessions: number; cards_seen: number } | null }) {
  return (
    <header className="relative overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br from-accent-lilac/30 via-brand-100 to-accent-mint/30 p-8 md:p-12">
      <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-accent-peach/40 blur-3xl" />
      <div className="absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-accent-mint/40 blur-3xl" />

      <div className="relative flex flex-col gap-4">
        <p className="font-mono text-xs tracking-widest text-ink-faint">study · no camera needed</p>
        <h1 className="font-display text-4xl font-bold leading-[1.05] md:text-5xl">
          learn signs anywhere.
        </h1>
        <p className="max-w-2xl text-ink-soft">
          dark room, train ride, no webcam, or just not in the mood to be on
          camera. every sign in the library has a card here: see the hand
          shape, memorize it, quiz yourself. cards you miss come back sooner,
          the ones you know drift further out.
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Button as={Link} href="/study/basics" size="lg">
            open the first deck
          </Button>
          <Button as={Link} href="/learn" variant="ghost" size="lg">
            practice on camera instead
          </Button>
        </div>

        <dl className="mt-6 flex flex-wrap gap-6 border-t border-ink/10 pt-6">
          <Stat label="cards" value={String(TOTAL_CARDS)} />
          <Stat label="decks" value={String(STUDY_DECKS.length)} />
          <Stat label="works offline" value="yes" />
          {stats && stats.total_sessions > 0 && (
            <Stat label="your sessions" value={String(stats.total_sessions)} />
          )}
        </dl>
      </div>
    </header>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="font-mono text-[10px] uppercase tracking-widest text-ink-faint">{label}</dt>
      <dd className="font-display text-xl font-bold tracking-tight">{value}</dd>
    </div>
  );
}

function DeckGrid({ srs }: { srs: StudyState | null }) {
  return (
    <section className="flex flex-col gap-5">
      <div>
        <p className="font-mono text-xs tracking-wide text-ink-faint">pick a deck</p>
        <h2 className="mt-1 font-display text-2xl font-bold md:text-3xl">
          every sign in the library, sorted into decks
        </h2>
      </div>

      <ul className="grid gap-5 sm:grid-cols-2">
        {STUDY_DECKS.map((deck) => (
          <li key={deck.id}>
            <DeckTile deck={deck} srs={srs} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function DeckTile({ deck, srs }: { deck: StudyDeck; srs: StudyState | null }) {
  const progress = srs ? deckProgress(srs, deck.cards) : null;
  const seenPct = progress ? Math.round((progress.seen / progress.total) * 100) : 0;
  const masteredPct = progress ? Math.round((progress.mastered / progress.total) * 100) : 0;

  return (
    <Link
      href={`/study/${deck.id}`}
      className="group relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-ink/10 bg-white p-7 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lifted"
    >
      <span
        className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${deck.accent} opacity-30 blur-2xl transition duration-500 group-hover:opacity-60`}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold">{deck.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{deck.blurb}</p>
        </div>
        <HandDiagram
          gestureId={deck.cards[0].id}
          className="h-16 w-16 shrink-0 opacity-70 transition group-hover:opacity-100"
        />
      </div>

      <div className="relative mt-auto flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-ink-faint">
          <span>{deck.cards.length} cards</span>
          {progress && (
            <span>
              {progress.seen} seen · {progress.mastered} mastered
              {progress.due > 0 && ` · ${progress.due} due`}
            </span>
          )}
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div className="relative h-full rounded-full bg-brand-300" style={{ width: `${seenPct}%` }}>
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${masteredPct}%` }} />
          </div>
        </div>
      </div>
    </Link>
  );
}

function HowItWorks() {
  const steps = [
    {
      label: "01",
      title: "flip and memorize",
      detail:
        "each card shows the hand shape first. flip it for the meaning, then mark whether you knew it.",
      accent: "bg-accent-mint",
    },
    {
      label: "02",
      title: "quiz yourself",
      detail:
        "multiple choice, both directions: name the sign from its shape, or pick the shape for a word. misses return sooner.",
      accent: "bg-accent-peach",
    },
    {
      label: "03",
      title: "take it to the camera",
      detail:
        "once a deck feels familiar, head to the mirror or a routine and sign it for real. the cards will have done their job.",
      accent: "bg-accent-lilac",
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-ink/10 bg-surface-muted p-8 md:p-12">
      <div className="absolute inset-0 bg-soft-grid bg-grid-md opacity-30" />
      <div className="relative">
        <p className="font-mono text-xs tracking-wide text-ink-faint">how study mode works</p>
        <h2 className="mt-1 font-display text-2xl font-bold md:text-3xl">
          memorize first, sign later
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.label}
              className="relative flex flex-col gap-2 rounded-3xl border border-ink/10 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-9 w-9 place-items-center rounded-xl ${s.accent} font-display text-sm font-bold text-ink`}
                >
                  {s.label}
                </span>
                <div className="h-px flex-1 bg-ink/10" />
              </div>
              <h3 className="font-display text-lg font-semibold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-ink-soft">{s.detail}</p>
            </div>
          ))}
        </div>
        <div className="relative mt-8 flex flex-wrap gap-3">
          <Button as={Link} href="/mirror" variant="ghost" size="sm">
            open the mirror
          </Button>
          <Button as={Link} href="/flashcards" variant="ghost" size="sm">
            print paper flashcards
          </Button>
        </div>
      </div>
    </section>
  );
}
