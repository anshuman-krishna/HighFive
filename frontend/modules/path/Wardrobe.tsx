"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/Button";
import { useJourney, useWearing } from "@/lib/journey";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { UNITS, type Accessory, type Unit } from "./curriculum";

/** pick what hiffy wears: anything earned at a milestone */
export function Wardrobe({ unlocked }: { unlocked: Accessory[] }) {
  const wearing = useWearing();
  const wear = useJourney((s) => s.wear);

  return (
    <section className="hf-panel p-5" aria-labelledby="wardrobe-title">
      <div className="flex items-center gap-3">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-peri-100 to-white shadow-soft">
          <BuddyFigure size={58} face="happy" wear={wearing} />
        </div>
        <div>
          <h3 id="wardrobe-title" className="font-display text-lg font-bold">
            hiffy&apos;s wardrobe
          </h3>
          <p className="text-xs text-ink-soft">
            {unlocked.length
              ? `${unlocked.length} of ${UNITS.length} found. tap one to try it on.`
              : "every milestone on the path hides something for hiffy to wear."}
          </p>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-4 gap-2">
        <li>
          <WardrobeSlot label="nothing" active={!wearing} onClick={() => wear(null)} />
        </li>
        {UNITS.map((u) => {
          const has = unlocked.includes(u.reward.accessory);
          return (
            <li key={u.id}>
              <WardrobeSlot
                label={has ? u.reward.name : `unit ${UNITS.indexOf(u) + 1}`}
                item={u.reward.accessory}
                locked={!has}
                active={wearing === u.reward.accessory}
                onClick={() => has && wear(u.reward.accessory)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function WardrobeSlot({
  label,
  item,
  locked = false,
  active,
  onClick,
}: {
  label: string;
  item?: Accessory;
  locked?: boolean;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locked}
      title={label}
      aria-label={locked ? `${label}, still locked` : `wear ${label}`}
      aria-pressed={active}
      className={`grid aspect-square w-full place-items-center overflow-hidden rounded-2xl ring-1 transition ${
        active ? "bg-brand-100 ring-2 ring-brand-500" : "bg-white/80 ring-ink/5 hover:-translate-y-0.5"
      } ${locked ? "cursor-not-allowed opacity-45 grayscale" : ""}`}
    >
      {item ? (
        <span className="-mt-3 block">
          <BuddyFigure size={52} wear={item} />
        </span>
      ) : (
        <span className="text-xs font-semibold text-ink-faint">none</span>
      )}
    </button>
  );
}

/** the big moment at the end of a unit */
export function MilestoneModal({ unit, onClose }: { unit: Unit; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const wear = useJourney((s) => s.wear);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="hf-dialog m-auto w-[min(30rem,calc(100vw-2rem))] overflow-hidden rounded-[2rem] p-0 shadow-lifted backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
      aria-labelledby="milestone-title"
    >
      <div className="relative isolate overflow-hidden px-6 pb-6 pt-10 text-center text-white">
        <div className="hf-night absolute inset-0 -z-10" aria-hidden />
        <div className="mx-auto grid h-40 w-40 place-items-center">
          <BuddyFigure size={150} act="dance" face="happy" wear={unit.reward.accessory} />
        </div>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.25em] text-white/60">milestone reached</p>
        <h2 id="milestone-title" className="mt-2 font-display text-3xl font-bold">
          {unit.title}, done!
        </h2>
        <p className="mx-auto mt-2 max-w-xs text-white/70">
          hiffy found <span className="font-semibold text-white">{unit.reward.name}</span> along the way. want to put it on?
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="accent"
            onClick={() => {
              wear(unit.reward.accessory);
              ref.current?.close();
            }}
          >
            wear it now
          </Button>
          <Button variant="dark" className="ring-1 ring-white/20" onClick={() => ref.current?.close()}>
            keep going
          </Button>
        </div>
      </div>
    </dialog>
  );
}
