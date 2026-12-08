"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { useAppStore } from "@/lib/store";
import { recordStudySession } from "@/services/api";
import { STUDY_DECK_BY_ID, isStudyDeckId, type StudyCardData, type StudyDeck } from "@/modules/study/deck";
import { QuizRound } from "@/modules/study/QuizRound";
import { StudyCard } from "@/modules/study/StudyCard";
import {
  buildQueue,
  deckProgress,
  gradeCard,
  loadStudyState,
  type DeckProgress,
} from "@/modules/study/srs";

type Mode = "learn" | "quiz";

export default function StudyDeckPage({ params }: { params: Promise<{ deck: string }> }) {
  const { deck: deckParam } = use(params);
  if (!isStudyDeckId(deckParam)) notFound();
  const deck = STUDY_DECK_BY_ID[deckParam];

  const profileId = useAppStore((s) => s.currentProfileId);
  const [mode, setMode] = useState<Mode>("learn");
  const [progress, setProgress] = useState<DeckProgress | null>(null);

  const refreshProgress = useCallback(() => {
    setProgress(deckProgress(loadStudyState(profileId), deck.cards));
  }, [profileId, deck]);

  useEffect(() => {
    refreshProgress();
  }, [refreshProgress]);

  return (
    <div className="container-page flex flex-col gap-8 py-12">
      <header className="flex flex-col gap-3">
        <Link href="/study" className="text-sm text-ink-faint underline-offset-2 hover:text-ink hover:underline">
          ← all decks
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-ink-faint">
              study · no camera needed
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">{deck.title}</h1>
            <p className="mt-2 max-w-xl text-ink-soft">{deck.blurb}</p>
          </div>
          {progress && (
            <dl className="flex gap-5">
              <ProgressStat label="cards" value={progress.total} />
              <ProgressStat label="seen" value={progress.seen} />
              <ProgressStat label="mastered" value={progress.mastered} />
              <ProgressStat label="due now" value={progress.due} />
            </dl>
          )}
        </div>
      </header>

      <div role="tablist" aria-label="study mode" className="inline-flex self-start rounded-full bg-white/80 p-1 shadow-soft ring-1 ring-ink/5">
        <ModeTab active={mode === "learn"} onClick={() => setMode("learn")}>
          🃏 learn the cards
        </ModeTab>
        <ModeTab active={mode === "quiz"} onClick={() => setMode("quiz")}>
          ⚡ quiz with combos
        </ModeTab>
      </div>

      <div className="mx-auto w-full max-w-2xl">
        {mode === "learn" ? (
          <BrowseRun
            deck={deck}
            profileId={profileId}
            onGraded={refreshProgress}
            onSwitchToQuiz={() => setMode("quiz")}
          />
        ) : (
          <QuizRound deck={deck} profileId={profileId} onRoundComplete={refreshProgress} />
        )}
      </div>
    </div>
  );
}

function ProgressStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-end">
      <dt className="text-[11px] font-semibold text-ink-faint">{label}</dt>
      <dd className="font-display text-xl font-bold tracking-tight">{value}</dd>
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-ink text-white shadow-soft" : "text-ink-soft hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

function BrowseRun({
  deck,
  profileId,
  onGraded,
  onSwitchToQuiz,
}: {
  deck: StudyDeck;
  profileId: string | null;
  onGraded: () => void;
  onSwitchToQuiz: () => void;
}) {
  const [queue, setQueue] = useState<StudyCardData[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [gotIt, setGotIt] = useState(0);
  const [done, setDone] = useState(false);

  const startRun = useCallback(() => {
    setQueue(buildQueue(deck.cards, loadStudyState(profileId)));
    setIndex(0);
    setFlipped(false);
    setGotIt(0);
    setDone(false);
  }, [deck, profileId]);

  useEffect(() => {
    startRun();
  }, [startRun]);

  useEffect(() => {
    if (!done || queue.length === 0 || !profileId) return;
    void recordStudySession({
      profileId,
      deck: deck.id,
      mode: "browse",
      cardsSeen: queue.length,
      correct: gotIt,
    });
  }, [done]);

  if (queue.length === 0) {
    return <p className="py-12 text-center text-sm text-ink-faint">shuffling cards…</p>;
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-5 hf-panel p-8 text-center shadow-soft">
        <span className="text-5xl" aria-hidden>
          {gotIt === queue.length ? "🌟" : "📚"}
        </span>
        <h2 className="font-display text-3xl font-bold">
          {gotIt} / {queue.length} marked as known
        </h2>
        <p className="max-w-sm text-sm text-ink-soft">
          cards you were unsure about come back first next time. ready to test
          yourself without the answers showing?
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={onSwitchToQuiz}>take the quiz</Button>
          <Button variant="ghost" onClick={startRun}>
            study again
          </Button>
        </div>
      </div>
    );
  }

  const card = queue[index];

  const grade = (known: boolean) => {
    gradeCard(profileId, card.id, known ? "good" : "again");
    onGraded();
    if (known) setGotIt((n) => n + 1);
    setFlipped(false);
    if (index + 1 >= queue.length) setDone(true);
    else setIndex((i) => i + 1);
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <span className="text-xs font-semibold text-ink-faint">
        card {index + 1} / {queue.length}
      </span>
      <StudyCard card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
      <div className="flex min-h-11 gap-3">
        {flipped && (
          <>
            <Button variant="ghost" onClick={() => grade(false)}>
              still learning
            </Button>
            <Button onClick={() => grade(true)}>got it</Button>
          </>
        )}
      </div>
    </div>
  );
}
