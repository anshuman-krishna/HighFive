"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Counter } from "@/components/form/Counter";
import { Segmented } from "@/components/form/choices";
import { addDays, dayKey } from "@/lib/dates";
import { usePracticeStore } from "@/lib/practice-store";
import { READ_ONLY } from "@/lib/site-status";
import { syncPractice } from "./usePracticeClock";

type When = "today" | "yesterday" | "two";

export function ManualLog({ profileId }: { profileId: string }) {
  const [minutes, setMinutes] = useState(10);
  const [when, setWhen] = useState<When>("today");
  const [note, setNote] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const offset = when === "today" ? 0 : when === "yesterday" ? -1 : -2;
    usePracticeStore.getState().addSeconds(profileId, minutes * 60, addDays(dayKey(), offset));
    void syncPractice();
    const day = when === "today" ? "to today" : when === "yesterday" ? "to yesterday" : "to two days ago";
    setNote(`added ${minutes} min ${day}${READ_ONLY ? ", kept on this device for now" : ""}.`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-lg font-semibold">practised away from the screen?</h2>
        <p className="mt-1 text-sm text-ink-soft">
          a class, a book, signing with a friend. it all counts, add it here.
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="manual-minutes" className="text-xs font-medium text-ink-soft">
            how long
          </label>
          <Counter
            id="manual-minutes"
            size="sm"
            value={minutes}
            min={5}
            max={120}
            step={5}
            unit={() => "min"}
            onChange={(v) => {
              setMinutes(v);
              setNote(null);
            }}
          />
        </div>
        <div className="flex min-w-[240px] flex-1 flex-col gap-2">
          <span className="text-xs font-medium text-ink-soft">when</span>
          <Segmented
            name="manual-when"
            value={when}
            onChange={(v) => {
              setWhen(v);
              setNote(null);
            }}
            options={[
              { value: "today", label: "today" },
              { value: "yesterday", label: "yesterday" },
              { value: "two", label: "2 days ago" },
            ]}
          />
        </div>
        <Button type="submit" variant="outline" className="h-10">
          add it
        </Button>
      </div>
      <p aria-live="polite" className="min-h-[1rem] text-xs text-ink-soft">
        {note}
      </p>
    </form>
  );
}
