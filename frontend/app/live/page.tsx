"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { NightStage } from "@/components/depth/NightStage";
import { HandModePicker } from "@/components/HandModePicker";
import { useHandMode } from "@/lib/hand-mode";
import { useRewards } from "@/lib/rewards";
import { play } from "@/lib/sfx";
import { useSignLanguage } from "@/lib/sign-language";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { useCamera } from "@/modules/camera/useCamera";
import { SkeletonOverlay, toOverlayHands } from "@/modules/mirror/SkeletonOverlay";
import { signTitle, type SignId } from "@/modules/mirror/signs";
import { LIVE_VOCAB, useLiveDetector } from "@/modules/live/useLiveDetector";
import { usePhraseBuilder } from "@/modules/live/usePhraseBuilder";
import { glossOf, sentenceFrom } from "@/modules/live/sentence";
import { useSpeech } from "@/modules/live/useSpeech";

const BANK: { label: string; icon: string; ids: SignId[] }[] = [
  { label: "people", icon: "🙋", ids: ["me", "you", "we", "mom", "dad", "friend", "family", "teacher", "baby"] },
  { label: "questions", icon: "❓", ids: ["who", "what", "when", "where", "why", "how"] },
  { label: "doing", icon: "🏃", ids: ["want", "need", "like", "love", "help", "know", "think", "understand", "learn", "sign", "see", "eat", "drink", "sleep", "play", "go", "come", "stop", "wait"] },
  { label: "things", icon: "🍎", ids: ["water", "food", "more", "bathroom", "book", "music", "phone", "dog", "cat", "home", "school", "work", "store"] },
  { label: "feelings", icon: "😊", ids: ["happy", "sad", "tired", "scared", "angry", "excited", "sick", "good", "bad"] },
  { label: "time", icon: "⏰", ids: ["now", "today", "tomorrow", "yesterday", "morning", "night", "again", "later", "finished"] },
  { label: "manners", icon: "👋", ids: ["hello", "thank_you", "please", "sorry", "yes", "no", "name", "welcome", "nice_to_meet"] },
];

const STARTERS: SignId[][] = [
  ["hello", "nice_to_meet"],
  ["me", "want", "water"],
  ["you", "name", "what"],
  ["thank_you", "friend"],
  ["me", "tired", "sleep", "now"],
  ["where", "bathroom"],
];

const BOOK_KEY = "highfive:phrasebook:v1";

export default function LivePage() {
  const camera = useCamera();
  const { videoRef } = camera;
  const cameraState = camera.state;
  const handMode = useHandMode((s) => s.mode);
  const lang = useSignLanguage((s) => s.lang);

  const detector = useLiveDetector({ videoRef, enabled: camera.live, handMode });
  const builder = usePhraseBuilder();
  const speech = useSpeech(builder.phrase);
  const [bank, setBank] = useState(0);
  const [book, setBook] = useState<SignId[][]>([]);
  const [spokenCount, setSpokenCount] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOK_KEY);
      if (raw) setBook(JSON.parse(raw));
    } catch {
      // a broken saved list just starts empty
    }
  }, []);

  useEffect(() => {
    builder.feed(detector.frame.match?.gestureId ?? null, performance.now());
  }, [detector.frame.match, builder]);

  // a little sound every time a word lands
  const length = builder.phrase.length;
  useEffect(() => {
    if (length > 0) play("tick");
  }, [length]);

  const match = detector.frame.match;
  const hasHand = detector.frame.hands.length > 0;
  const live = cameraState === "live";
  const sentence = useMemo(() => sentenceFrom(builder.phrase, lang), [builder.phrase, lang]);
  const gloss = useMemo(() => glossOf(builder.phrase), [builder.phrase]);

  const sayIt = () => {
    if (!sentence) return;
    speech.speak(sentence);
    // a few fives for the first sentences each visit, so it doesn't turn into a coin tap
    if (builder.phrase.length >= 3 && spokenCount < 5) {
      useRewards.getState().earn(3, "spoke a sentence");
      setSpokenCount((n) => n + 1);
    }
  };

  const persist = (next: SignId[][]) => {
    setBook(next);
    try {
      window.localStorage.setItem(BOOK_KEY, JSON.stringify(next));
    } catch {
      // not saved, but still on screen
    }
  };

  const save = () => {
    if (builder.phrase.length === 0) return;
    const key = builder.phrase.join(" ");
    persist([builder.phrase.slice(), ...book.filter((p) => p.join(" ") !== key)].slice(0, 8));
    play("pop");
  };

  return (
    <div className="relative isolate overflow-hidden bg-[#15122b] text-white">
      <NightStage pieces={live ? "none" : "all"} />

      {/* the stage: camera, or a friendly invitation */}
      <section className="relative flex min-h-[52vh] flex-col">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 h-full w-full -scale-x-100 object-cover transition-opacity ${live ? "opacity-60" : "opacity-0"}`}
        />
        {live && (
          <SkeletonOverlay
            hands={toOverlayHands(detector.frame.hands).map((h) => ({ ...h, band: match ? h.band : "partial" }))}
            ignored={detector.frame.ignored}
          />
        )}

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-6 py-10">
          {!live ? (
            <div className="flex max-w-xl flex-col items-center gap-4 text-center">
              <BuddyFigure size={92} act="wave" face="happy" />
              <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#ffd25e]">live mode</p>
              <h1 className="font-display text-4xl font-bold leading-tight md:text-5xl">sign a sentence. hear it out loud.</h1>
              <p className="text-white/65">
                hold each sign until the ring fills and it drops into your sentence. then press play and HighFive says it for you.
                no camera? tap words below instead.
              </p>
              <HandModePicker tone="dark" className="items-center text-center" />
              <Button onClick={camera.start} size="lg" disabled={cameraState === "requesting"}>
                {cameraState === "requesting" ? "opening camera…" : "start camera"}
              </Button>
              {camera.error && <p className="max-w-sm text-center text-sm text-accent-peach">{camera.error}</p>}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <p className="text-xs font-semibold text-white/50">
                {detector.frame.wrongHand ? `watching your ${handMode} hand only` : hasHand ? (match ? "hold it…" : "keep going, no clear match yet") : "show your hands"}
              </p>
              <div className="relative grid h-44 w-44 place-items-center">
                <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
                  <defs>
                    <linearGradient id="liveRing" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#6fe3b8" />
                      <stop offset="1" stopColor="#ffd25e" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="45" fill="rgba(21,18,43,0.55)" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="url(#liveRing)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${builder.hold * 283} 283`}
                    style={{ transition: "stroke-dasharray 90ms linear" }}
                  />
                </svg>
                <span className="relative max-w-[8.5rem] text-center font-display text-3xl font-bold leading-tight">{match ? signTitle(match.gestureId) : "…"}</span>
              </div>
              {match && <p className="text-sm text-white/55">{Math.round(match.accuracy * 100)}% sure</p>}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <HandModePicker tone="dark" className="items-center text-center" />
                <Button variant="ghost" size="sm" onClick={camera.stop}>
                  stop camera
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* the sentence strip */}
      <section className="relative z-10 border-t border-white/10 bg-gradient-to-b from-[#1d1838] to-[#15122b] px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
          <div className="rounded-[2rem] bg-white/[0.06] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-white/10 md:p-7">
            <div className="flex flex-wrap items-center gap-2" aria-live="polite">
              {builder.phrase.length === 0 && <span className="text-white/40">your sentence shows up here, one word at a time.</span>}
              {builder.phrase.map((id, i) => (
                <button
                  key={`${id}-${i}`}
                  type="button"
                  onClick={() => builder.removeAt(i)}
                  className="hf-pop group inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-b from-[#fffaf3] to-[#ffe9d6] px-3.5 py-2 font-display text-lg font-bold text-ink shadow-[0_4px_0_#d9a37a,0_10px_18px_-8px_rgba(0,0,0,0.5)] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_1px_0_#d9a37a]"
                  title="tap to remove"
                >
                  {signTitle(id)}
                  <span className="text-xs text-ink-faint opacity-0 transition group-hover:opacity-100">✕</span>
                </button>
              ))}
            </div>

            {builder.phrase.length > 0 && (
              <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
                <div>
                  <p className="text-[11px] font-bold tracking-wide text-white/40">signed (gloss)</p>
                  <p className="font-mono text-sm text-white/60">{gloss}</p>
                  <p className="mt-2 text-[11px] font-bold tracking-wide text-[#ffd25e]">said out loud</p>
                  <p className="font-display text-2xl font-bold md:text-3xl">{lang === "lsf" ? `«\u00a0${sentence}\u00a0»` : `“${sentence}”`}</p>
                </div>
                {speech.supported ? (
                  <Button size="lg" variant="accent" onClick={speech.speaking ? speech.stop : sayIt}>
                    {speech.speaking ? "■ stop" : "▶ say it"}
                  </Button>
                ) : (
                  <span className="text-sm text-white/50">this browser can&apos;t speak out loud</span>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <Button variant="ghost" size="sm" onClick={builder.removeLast} disabled={builder.phrase.length === 0}>
                ↶ undo
              </Button>
              <Button variant="ghost" size="sm" onClick={builder.clear} disabled={builder.phrase.length === 0}>
                clear
              </Button>
              <Button variant="ghost" size="sm" onClick={save} disabled={builder.phrase.length === 0}>
                ☆ save phrase
              </Button>
              {speech.supported && (
                <>
                  <Button variant="ghost" size="sm" onClick={speech.toggle} aria-pressed={speech.enabled}>
                    {speech.enabled ? "🔊 saying each word" : "🔈 say each word"}
                  </Button>
                  <label className="ml-auto flex items-center gap-2 text-xs text-white/55">
                    voice speed
                    <input
                      type="range"
                      min={0.6}
                      max={1.4}
                      step={0.05}
                      value={speech.rate}
                      onChange={(e) => speech.setRate(Number(e.target.value))}
                      className="accent-[#ffd25e]"
                    />
                  </label>
                </>
              )}
            </div>
            {speech.supported && !speech.hasVoice && (
              <p className="mt-3 text-xs text-[#ffc1da]">no {lang === "lsf" ? "french" : "english"} voice is installed on this device, so it will use whatever voice it has.</p>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="rounded-[2rem] bg-white/[0.04] p-5 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-lg font-bold">word bank</p>
                <p className="text-xs text-white/45">{LIVE_VOCAB.length} words live mode listens for</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5" role="tablist">
                {BANK.map((b, i) => (
                  <button
                    key={b.label}
                    role="tab"
                    aria-selected={bank === i}
                    onClick={() => setBank(i)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${bank === i ? "bg-white text-ink" : "bg-white/10 text-white/70 hover:bg-white/15"}`}
                  >
                    {b.icon} {b.label}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {BANK[bank].ids.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => builder.add(id)}
                    className="rounded-xl bg-white/10 px-3 py-1.5 text-sm font-semibold text-white shadow-[0_3px_0_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:bg-white/15 active:translate-y-0.5 active:shadow-none"
                  >
                    {signTitle(id)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] bg-white/[0.04] p-5 ring-1 ring-white/10">
              <p className="font-display text-lg font-bold">{book.length ? "my phrases" : "try one"}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {(book.length ? book : STARTERS).map((p, i) => (
                  <li key={p.join("-")} className="group flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => builder.replace(p)}
                      className="flex-1 truncate rounded-xl bg-white/5 px-3 py-2 text-left text-sm text-white/80 transition hover:bg-white/10"
                    >
                      {sentenceFrom(p, lang)}
                    </button>
                    {book.length > 0 && (
                      <button
                        type="button"
                        onClick={() => persist(book.filter((_, j) => j !== i))}
                        className="text-xs text-white/30 opacity-0 transition hover:text-white/70 group-hover:opacity-100 focus:opacity-100"
                        aria-label="forget this phrase"
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
