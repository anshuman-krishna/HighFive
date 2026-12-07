"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { useAppStore } from "@/lib/store";
import { recordStudySession } from "@/services/api";
import { HandDiagram } from "./HandDiagram";
import { displayTerm } from "./StudyCard";
import { buildQueue, gradeCard, loadStudyState } from "./srs";
import type { StudyCardData, StudyDeck } from "./deck";

const ROUND_LENGTH = 10;
const OPTION_COUNT = 4;

type Direction = "sign-to-term" | "term-to-sign";

type Question = {
  card: StudyCardData;
  direction: Direction;
  options: StudyCardData[];
};

type Props = {
  deck: StudyDeck;
  profileId: string | null;
  onRoundComplete?: () => void;
};

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function QuizRound({ deck, profileId, onRoundComplete }: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<StudyCardData[]>([]);
  const [finished, setFinished] = useState(false);

  const startRound = useCallback(() => {
    const state = loadStudyState(profileId);
    const cards = buildQueue(deck.cards, state).slice(0, ROUND_LENGTH);
    setQuestions(
      cards.map((card) => {
        const distractors = shuffle(deck.cards.filter((c) => c.id !== card.id)).slice(
          0,
          OPTION_COUNT - 1,
        );
        return {
          card,
          direction: (Math.random() < 0.5 ? "sign-to-term" : "term-to-sign") as Direction,
          options: shuffle([card, ...distractors]),
        };
      }),
    );
    setIndex(0);
    setPicked(null);
    setScore(0);
    setMissed([]);
    setFinished(false);
  }, [deck, profileId]);

  useEffect(() => {
    startRound();
  }, [startRound]);

  useEffect(() => {
    if (!finished || questions.length === 0) return;
    onRoundComplete?.();
    if (profileId) {
      void recordStudySession({
        profileId,
        deck: deck.id,
        mode: "quiz",
        cardsSeen: questions.length,
        correct: score,
      });
    }
  }, [finished]);

  if (questions.length === 0) {
    return <p className="py-12 text-center text-sm text-ink-faint">shuffling cards…</p>;
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="flex flex-col items-center gap-5 rounded-3xl border border-ink/10 bg-white p-8 text-center shadow-soft">
        <span className="text-5xl" aria-hidden>
          {pct >= 80 ? "🎉" : pct >= 50 ? "💪" : "🌱"}
        </span>
        <h2 className="font-display text-3xl font-bold">
          {score} / {questions.length}
        </h2>
        <p className="text-sm text-ink-soft">
          {pct >= 80
            ? "strong round. these cards are settling in."
            : "every miss goes back in the queue, so it comes around again soon."}
        </p>
        {missed.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {missed.map((card) => (
              <span key={card.id} className="pill bg-surface-muted text-ink-soft">
                {card.symbol} {displayTerm(card)}
              </span>
            ))}
          </div>
        )}
        <Button onClick={startRound}>another round</Button>
      </div>
    );
  }

  const q = questions[index];
  const answered = picked !== null;
  const promptTint = !answered
    ? "border-ink/10 bg-white"
    : picked === q.card.id
      ? "border-emerald-300 bg-emerald-50"
      : "border-red-300 bg-red-50";

  const answer = (option: StudyCardData) => {
    if (answered) return;
    setPicked(option.id);
    const correct = option.id === q.card.id;
    gradeCard(profileId, q.card.id, correct ? "good" : "again");
    if (correct) setScore((s) => s + 1);
    else setMissed((m) => [...m, q.card]);
    useAppStore.getState().setMascotMood(correct ? "happy" : "encouraging");
  };

  const next = () => {
    setPicked(null);
    if (index + 1 >= questions.length) setFinished(true);
    else setIndex((i) => i + 1);
  };

  const wasCorrect = answered && picked === q.card.id;

  const optionClass = (option: StudyCardData) => {
    if (!answered) {
      return "border-ink/10 bg-white hover:-translate-y-0.5 hover:border-ink/40";
    }
    if (option.id === q.card.id) {
      return "border-emerald-500 bg-emerald-100 text-emerald-900 ring-2 ring-emerald-400 scale-[1.02] shadow-soft";
    }
    if (option.id === picked) {
      return "border-red-400 bg-red-100 text-red-900 ring-2 ring-red-300";
    }
    return "border-ink/10 bg-white opacity-40";
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tracking-widest text-ink-faint">
          question {index + 1} / {questions.length}
        </span>
        <span className="pill bg-surface-muted text-ink-soft">score {score}</span>
      </div>

      {q.direction === "sign-to-term" ? (
        <>
          <div className={`flex flex-col items-center gap-2 rounded-3xl border p-6 shadow-soft transition ${promptTint}`}>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink-faint">
              which sign is this?
            </span>
            <HandDiagram gestureId={q.card.id} className="h-44 w-44" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => answer(option)}
                className={`flex items-center justify-center gap-2 rounded-2xl border p-4 font-display text-lg font-semibold transition ${optionClass(option)}`}
              >
                <span aria-hidden>{option.symbol}</span>
                {displayTerm(option)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className={`flex flex-col items-center gap-2 rounded-3xl border p-6 shadow-soft transition ${promptTint}`}>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink-faint">
              pick the matching hand shape
            </span>
            <span className="text-4xl" aria-hidden>
              {q.card.symbol}
            </span>
            <span className="font-display text-2xl font-bold">{displayTerm(q.card)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => answer(option)}
                className={`flex items-center justify-center rounded-2xl border p-3 transition ${optionClass(option)}`}
                aria-label={answered ? displayTerm(option) : "hand shape option"}
              >
                <HandDiagram gestureId={option.id} className="h-28 w-28" />
              </button>
            ))}
          </div>
        </>
      )}

      <div className="flex min-h-11 items-center justify-between">
        {answered ? (
          <span
            className={`font-display text-sm font-semibold ${
              wasCorrect ? "text-emerald-600" : "text-red-500"
            }`}
          >
            {wasCorrect
              ? "correct!"
              : `not quite, the answer is ${displayTerm(q.card)}`}
          </span>
        ) : (
          <span />
        )}
        {answered && (
          <Button onClick={next}>
            {index + 1 >= questions.length ? "see results" : "next"}
          </Button>
        )}
      </div>
    </div>
  );
}
