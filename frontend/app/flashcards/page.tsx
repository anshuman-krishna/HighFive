"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/Button";
import { SignMark } from "@/components/SignMark";
import { fetchLessons, type Lesson } from "@/services/api";

type Deck = "words" | "alphabet" | "all";

const DECKS: { id: Deck; label: string }[] = [
  { id: "words", label: "word signs" },
  { id: "alphabet", label: "alphabet" },
  { id: "all", label: "everything" },
];

export default function FlashcardsPage() {
  const [deck, setDeck] = useState<Deck>("words");

  const lessonsQuery = useQuery({ queryKey: ["lessons"], queryFn: fetchLessons });
  const lessons = lessonsQuery.data ?? [];
  const cards = lessons.filter((lesson) => inDeck(lesson, deck));

  return (
    <div className="container-page flex flex-col gap-8 py-12 print:gap-4 print:py-0">
      <PrintStyles />

      <header className="flex flex-col gap-2 print:hidden">
        <p className="font-mono text-xs tracking-wide text-ink-faint">flashcards</p>
        <h1 className="font-display text-3xl font-bold md:text-4xl">
          take the signs off the screen
        </h1>
        <p className="max-w-2xl text-ink-soft">
          print a deck, cut along the dashed lines, and practise anywhere, at the
          dinner table, in the classroom, in the waiting room.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex gap-2">
          {DECKS.map((d) => {
            const count = lessons.filter((lesson) => inDeck(lesson, d.id)).length;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDeck(d.id)}
                className={`pill transition ${
                  deck === d.id
                    ? "bg-ink text-white"
                    : "bg-white text-ink-soft hover:text-ink"
                }`}
              >
                {d.label}
                {count > 0 && <span className="ml-1.5 opacity-60">{count}</span>}
              </button>
            );
          })}
        </div>
        <Button size="sm" onClick={() => window.print()} disabled={cards.length === 0}>
          print {cards.length} cards
        </Button>
      </div>

      {lessonsQuery.isLoading ? (
        <p className="text-sm text-ink-faint print:hidden">loading the catalog…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2 print:gap-3">
          {cards.map((lesson) => (
            <Flashcard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </div>
  );
}

function inDeck(lesson: Lesson, deck: Deck): boolean {
  if (deck === "all") return true;
  const isAlphabet = lesson.tags.includes("alphabet");
  return deck === "alphabet" ? isAlphabet : !isAlphabet;
}

function Flashcard({ lesson }: { lesson: Lesson }) {
  return (
    <article className="flex break-inside-avoid flex-col gap-3 rounded-2xl border-2 border-dashed border-ink/25 bg-white p-6 print:p-5">
      <header className="flex items-start justify-between gap-2">
        <span className="pill bg-surface-muted text-ink-faint">{lesson.difficulty}</span>
        <SignMark size={22} />
      </header>
      <h2 className="font-display text-2xl font-bold leading-tight">{lesson.title}</h2>
      <p className="text-sm leading-relaxed text-ink-soft">{lesson.description}</p>
    </article>
  );
}

function PrintStyles() {
  return (
    <style>{`
      @media print {
        @page { margin: 1cm; }
        body > div > header,
        body > div > footer {
          display: none !important;
        }
      }
    `}</style>
  );
}
