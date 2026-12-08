"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { READ_ONLY, useSiteNotice, type PausedAction } from "@/lib/site-status";
import { DEMO } from "@/modules/auth/session";

const WHAT_WORKS = [
  "the accounts, streaks and progress you see were already here before the rebuild.",
  "making new accounts, adding profiles and saving changes are paused for a little while.",
  "lessons, practice, live mode, games and flashcards all work as normal.",
  "your practice still earns xp while you're here. it just isn't saved to the server yet.",
];

export function RebuildNotice() {
  const expanded = useSiteNotice((s) => s.expanded);
  const setExpanded = useSiteNotice((s) => s.setExpanded);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [expanded, setExpanded]);

  if (!READ_ONLY) return null;

  return (
    <>
      <div
        ref={panelRef}
        className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 print:hidden md:bottom-6 md:right-6"
        data-tour="rebuild-notice"
      >
        {expanded && (
          <div
            id="rebuild-panel"
            role="region"
            aria-label="about the database rebuild"
            className="hf-pop w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-white/60 bg-white/95 shadow-lifted backdrop-blur"
          >
            <div className="hf-rebuild-gradient px-5 py-4 text-ink">
              <p className="font-display text-base font-bold">we&apos;re rebuilding our database</p>
              <p className="mt-0.5 text-xs text-ink/70">a short pause on saving, nothing else.</p>
            </div>
            <ul className="flex flex-col gap-2.5 px-5 py-4 text-sm leading-snug text-ink-soft">
              {WHAT_WORKS.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between gap-3 border-t border-ink/5 px-5 py-3">
              <Link
                href="/login"
                onClick={() => setExpanded(false)}
                className="text-xs font-semibold text-brand-700 underline-offset-2 hover:underline"
              >
                look around as the demo family
              </Link>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded-lg bg-surface-muted px-3 py-1 text-xs font-medium text-ink transition hover:bg-ink hover:text-white"
              >
                got it
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls="rebuild-panel"
          className="hf-rebuild-gradient group flex items-center gap-2 rounded-full border border-white/70 py-1.5 pl-2 pr-3.5 text-xs font-semibold text-ink shadow-lifted transition hover:-translate-y-0.5"
        >
          <BuildingBlocks />
          database rebuilding
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden
          >
            <path d="M2 6.5 5 3.5l3 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <PausedDialog />
    </>
  );
}

function BuildingBlocks() {
  return (
    <span className="relative grid h-6 w-6 place-items-center rounded-full bg-white/70" aria-hidden>
      <svg width="14" height="14" viewBox="0 0 14 14">
        <rect x="1.5" y="8" width="5" height="4.5" rx="1" fill="#ff7049" />
        <rect x="7.5" y="8" width="5" height="4.5" rx="1" fill="#7cd6b6" />
        <rect className="hf-block-drop" x="4.5" y="2" width="5" height="4.5" rx="1" fill="#ffb38a" />
      </svg>
    </span>
  );
}

const PAUSED_COPY: Record<PausedAction, { title: string; body: string }> = {
  "create-account": {
    title: "new accounts are paused for now",
    body: "we're rebuilding the database that stores accounts, so sign-ups are switched off until it's back. you can still explore everything with the demo family account, or keep learning without signing in.",
  },
  "add-profile": {
    title: "adding profiles is paused for now",
    body: "new learner profiles will be back once the database rebuild is done. switch between the existing profiles to see how each one is getting on.",
  },
  "save-routine": {
    title: "saving routines is paused for now",
    body: "you can build and preview a routine, but saving it has to wait until the database is back. every built-in routine is still ready to play.",
  },
  "save-plan": {
    title: "saving plans is paused for now",
    body: "your plan can't be stored while we rebuild the database. the existing plans are still here to look through, and practice still counts on this device.",
  },
  "change-goal": {
    title: "goal changes are paused for now",
    body: "daily goals are frozen while the database is rebuilt. keep practising, your xp still adds up while you're here.",
  },
};

function PausedDialog() {
  const paused = useSiteNotice((s) => s.paused);
  const close = useSiteNotice((s) => s.closePaused);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (paused && !dialog.open) dialog.showModal();
    if (!paused && dialog.open) dialog.close();
  }, [paused]);

  const copy = paused ? PAUSED_COPY[paused] : null;

  return (
    <dialog
      ref={dialogRef}
      onClose={close}
      onClick={(e) => e.target === dialogRef.current && close()}
      aria-labelledby="paused-title"
      className="hf-dialog w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-[28px] border border-white/60 bg-white p-0 text-ink shadow-lifted"
    >
      {copy && (
        <div>
          <div className="hf-rebuild-gradient relative overflow-hidden px-7 pb-6 pt-7">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/80 shadow-soft">
                <svg width="26" height="26" viewBox="0 0 14 14" aria-hidden>
                  <rect x="1.5" y="8" width="5" height="4.5" rx="1" fill="#ff7049" />
                  <rect x="7.5" y="8" width="5" height="4.5" rx="1" fill="#7cd6b6" />
                  <rect className="hf-block-drop" x="4.5" y="2" width="5" height="4.5" rx="1" fill="#ffb38a" />
                </svg>
              </span>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">database rebuild</p>
            </div>
            <h2 id="paused-title" className="mt-4 font-display text-2xl font-bold leading-tight">
              {copy.title}
            </h2>
          </div>
          <div className="flex flex-col gap-5 px-7 py-6">
            <p className="leading-relaxed text-ink-soft">{copy.body}</p>
            <div className="rounded-2xl bg-surface-muted px-4 py-3 text-sm">
              <p className="font-medium text-ink">try the demo family</p>
              <p className="mt-0.5 font-mono text-xs text-ink-soft">{DEMO.email} · {DEMO.password}</p>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Link
                href="/login"
                onClick={close}
                className="rounded-xl border border-ink/15 bg-white px-4 py-2 text-sm font-medium transition hover:border-ink/40"
              >
                sign in as the demo family
              </Link>
              <button
                type="button"
                onClick={close}
                className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-ink transition hover:bg-brand-400"
                autoFocus
              >
                keep exploring
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
