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
/** a printed sheet holds three columns of four cards */
const PER_SHEET = 12;

export default function FlashcardsPage() {
  const [deck, setDeck] = useState<string>(STUDY_DECKS[0].id);
  const lang = useSignLanguage((s) => s.lang);

  const cards = useMemo(() => {
    if (deck !== ALL) return STUDY_DECKS.find((d) => d.id === deck)?.cards ?? [];
    const seen = new Set<string>();
    return STUDY_DECKS.flatMap((d) => d.cards).filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  }, [deck]);
  const total = useMemo(() => new Set(STUDY_DECKS.flatMap((d) => d.cards.map((c) => c.id))).size, []);
  const deckTitle = deck === ALL ? "everything" : (STUDY_DECKS.find((d) => d.id === deck)?.title ?? "");
  const sheets = useMemo(() => {
    const out: StudyCardData[][] = [];
    for (let i = 0; i < cards.length; i += PER_SHEET) out.push(cards.slice(i, i + PER_SHEET));
    return out;
  }, [cards]);

  return (
    <div className="container-page flex flex-col gap-8 py-12 print:block print:max-w-none print:p-0">
      <PrintPage />

      <PageHero icon="scissors" tint="sun" size="sm" kicker="printable cards" title="cards for the fridge" mark="fridge" className="print:hidden">
        pick a deck, print it, cut along the dashed lines and practise anywhere: the dinner table, the classroom, the waiting room.
        cards follow your sign language ({SIGN_LANGUAGES[lang].short}) and your hand.
      </PageHero>

      <div className="hf-panel flex flex-col gap-3 p-4 print:hidden md:flex-row md:items-start md:justify-between md:gap-4">
        {/* phones: three rows that scroll sideways, so the print button stays in reach */}
        <div className="hf-deck-chips -mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:overflow-visible md:p-0">
          <div className="flex w-[140rem] flex-wrap gap-1.5 md:w-auto">
          {[{ id: ALL, title: "everything", count: total }, ...STUDY_DECKS.map((d) => ({ id: d.id, title: d.title, count: d.cards.length }))].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDeck(d.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition ${deck === d.id ? "bg-ink text-white shadow-soft" : "bg-surface-muted/80 text-ink-soft hover:bg-surface-muted hover:text-ink"}`}
            >
              {d.title}
              <span className="ml-1.5 opacity-60">{d.count}</span>
            </button>
          ))}
          </div>
        </div>
        <div className="order-first flex shrink-0 items-center justify-between gap-3 md:order-none md:flex-col md:items-end md:gap-1.5">
          <Button size="sm" variant="accent" onClick={() => window.print()} disabled={cards.length === 0} className="shrink-0 whitespace-nowrap">
            print {cards.length} cards
          </Button>
          <span className="text-xs text-ink-faint">
            {sheets.length === 1 ? "1 sheet · 12 cards a sheet" : `${sheets.length} sheets · 12 cards a sheet`}
          </span>
        </div>
      </div>

      {/* on screen: roomy cards to browse */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:hidden">
        {cards.map((card) => (
          <Flashcard key={card.id} card={card} />
        ))}
      </div>

      {/* on paper: full sheets of even cards with shared cut lines */}
      <div className="hidden print:block" aria-hidden>
        {sheets.map((sheet, i) => (
          <section key={i} className="hf-sheet">
            <header className="hf-sheet-head">
              <span className="hf-sheet-brand">
                <SignMark size={14} />
                HighFive
              </span>
              <span>{deckTitle}</span>
              <span>{SIGN_LANGUAGES[lang].short}</span>
              <span className="hf-sheet-cut">✂ cut along the dashed lines</span>
              <span className="hf-sheet-page">
                {i + 1} / {sheets.length}
              </span>
            </header>
            <div className="hf-sheet-grid">
              {sheet.map((card) => (
                <PrintCard key={card.id} card={card} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function Flashcard({ card }: { card: StudyCardData }) {
  const gloss = signGloss(card.id);
  return (
    <article className="group flex break-inside-avoid gap-4 rounded-3xl border-2 border-dashed border-ink/20 bg-white p-5 transition hover:-translate-y-1 hover:rotate-[-0.6deg] hover:shadow-soft">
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

/** one cut-out card: the hand on top, the word under it, the hint at the foot */
function PrintCard({ card }: { card: StudyCardData }) {
  return (
    <article className="hf-pcard">
      <span className="hf-pcard-emoji">{card.symbol}</span>
      <div className="hf-pcard-hand">
        <HandDiagram gestureId={card.id} className="h-full w-full" />
      </div>
      <h2 className="hf-pcard-title">{signTitle(card.id)}</h2>
      <p className="hf-pcard-hint">{signHint(card.id)}</p>
    </article>
  );
}

/**
 * paper rules for this page. sizes are in millimetres so a sheet fits both
 * A4 and US letter: four rows of 60 mm plus the header stay inside letter's
 * printable height, and the three columns stretch to the paper's width.
 */
function PrintPage() {
  return (
    <style>{`
      @media print {
        @page { margin: 12mm; }
        .hf-sheet { break-after: page; page-break-after: always; font-family: var(--font-inter), system-ui, sans-serif; color: #1a1d26; }
        .hf-sheet:last-child { break-after: auto; page-break-after: auto; }
        .hf-sheet-head { display: flex; align-items: center; gap: 2.5mm; height: 8mm; margin-bottom: 3mm; font-size: 8pt; color: #6b7083; }
        .hf-sheet-head > span:not(:first-child)::before { content: "·"; margin-right: 2.5mm; color: #b3b5c4; }
        .hf-sheet-head .hf-sheet-cut::before, .hf-sheet-head .hf-sheet-page::before { content: none; }
        .hf-sheet-brand { display: inline-flex; align-items: center; gap: 1.5mm; font-family: var(--font-space-grotesk), sans-serif; font-weight: 700; color: #1a1d26; }
        .hf-sheet-cut { margin-left: auto; }
        .hf-sheet-page { font-variant-numeric: tabular-nums; }
        .hf-sheet-grid { display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: 60mm; border-top: 0.4mm dashed #b9bccb; border-left: 0.4mm dashed #b9bccb; }
        .hf-pcard { position: relative; display: flex; flex-direction: column; align-items: center; padding: 4mm 4mm 3.5mm; border-right: 0.4mm dashed #b9bccb; border-bottom: 0.4mm dashed #b9bccb; break-inside: avoid; overflow: hidden; text-align: center; }
        .hf-pcard-emoji { position: absolute; top: 3mm; left: 3.5mm; font-size: 12pt; line-height: 1; }
        .hf-pcard-hand { width: 26mm; height: 31mm; flex: none; }
        .hf-pcard-title { margin-top: 2mm; font-family: var(--font-space-grotesk), sans-serif; font-size: 15pt; font-weight: 700; line-height: 1.1; letter-spacing: -0.01em; }
        .hf-pcard-hint { margin-top: 1.5mm; max-width: 50mm; font-size: 8pt; line-height: 1.35; color: #4b5063; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
      }
    `}</style>
  );
}
