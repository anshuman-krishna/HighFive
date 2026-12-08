"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { PageHero } from "@/components/PageHero";
import { SignMark } from "@/components/SignMark";
import { useSignLanguage, SIGN_LANGUAGES } from "@/lib/sign-language";
import { signGloss, signHint, signTitle } from "@/modules/mirror/signs";
import { HandDiagram } from "@/modules/study/HandDiagram";
import { STUDY_DECKS, type StudyCardData } from "@/modules/study/deck";

const ALL = "all";

export default function FlashcardsPage() {
  const [deck, setDeck] = useState<string>(STUDY_DECKS[0].id);
  const lang = useSignLanguage((s) => s.lang);

  const cards = useMemo(() => {
    if (deck !== ALL) return STUDY_DECKS.find((d) => d.id === deck)?.cards ?? [];
    const seen = new Set<string>();
    return STUDY_DECKS.flatMap((d) => d.cards).filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  }, [deck]);
  const total = useMemo(() => new Set(STUDY_DECKS.flatMap((d) => d.cards.map((c) => c.id))).size, []);

  return (
    <div className="container-page flex flex-col gap-8 py-12 print:gap-4 print:py-0">
      <PrintStyles />

      <PageHero icon="print" tint="sun" kicker="printable cards" title="take the signs off the screen" mark="off the screen" className="print:hidden">
        pick a deck, print it, cut along the dashed lines and practise anywhere: the dinner table, the classroom, the waiting room.
        cards follow your sign language ({SIGN_LANGUAGES[lang].short}) and your hand.
      </PageHero>

      <div className="hf-panel flex flex-col gap-4 p-4 print:hidden md:flex-row md:items-start md:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[{ id: ALL, title: "everything", count: total }, ...STUDY_DECKS.map((d) => ({ id: d.id, title: d.title, count: d.cards.length }))].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDeck(d.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${deck === d.id ? "bg-ink text-white shadow-soft" : "bg-surface-muted/80 text-ink-soft hover:bg-surface-muted hover:text-ink"}`}
            >
              {d.title}
              <span className="ml-1.5 opacity-60">{d.count}</span>
            </button>
          ))}
        </div>
        <Button size="sm" variant="accent" onClick={() => window.print()} disabled={cards.length === 0} className="shrink-0">
          print {cards.length} cards
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 print:gap-3">
        {cards.map((card) => (
          <Flashcard key={card.id} card={card} />
        ))}
      </div>
    </div>
  );
}

function Flashcard({ card }: { card: StudyCardData }) {
  const gloss = signGloss(card.id);
  return (
    <article className="group flex break-inside-avoid gap-4 rounded-3xl border-2 border-dashed border-ink/20 bg-white p-5 transition hover:-translate-y-1 hover:rotate-[-0.6deg] hover:shadow-soft print:p-4">
      <div className="grid h-28 w-24 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#fff8ef] to-[#ffeede] p-2">
        <HandDiagram gestureId={card.id} className="h-full w-full" label={`hand shape for ${signTitle(card.id)}`} />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-2xl" aria-hidden>
            {card.symbol}
          </span>
          <SignMark size={20} />
        </div>
        <h2 className="font-display text-2xl font-bold leading-tight">{signTitle(card.id)}</h2>
        {gloss && <p className="-mt-1 text-xs text-ink-faint">“{gloss}”</p>}
        <p className="text-sm leading-relaxed text-ink-soft">{signHint(card.id)}</p>
      </div>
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
