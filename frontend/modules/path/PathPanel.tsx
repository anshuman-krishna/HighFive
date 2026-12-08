"use client";

import { Button } from "@/components/Button";
import { HandGlyph, TINTS } from "@/components/depth/Squircle3D";
import { starsFor, type Mastery } from "@/lib/journey";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { signGloss, signTitle } from "@/modules/mirror/signs";
import type { PathNode } from "./curriculum";

type Props = {
  node: PathNode;
  nodes: PathNode[];
  current: PathNode | null;
  mastery: Record<string, Mastery>;
  lessonsPerDay: number;
  onStart: (node: PathNode) => void;
  onWear: () => void;
};

const KIND_LABEL: Record<PathNode["kind"], string> = {
  lesson: "lesson",
  side: "side road",
  checkpoint: "checkpoint",
  milestone: "milestone",
};

function minutesFor(node: PathNode) {
  const steps = node.routine?.steps.length ?? 0;
  return Math.max(1, Math.round((steps * 45) / 60));
}

/** stops still to clear on the main road before this one opens */
function stopsAway(node: PathNode, nodes: PathNode[], current: PathNode | null): number {
  if (!current || node.state !== "locked") return 0;
  return nodes.filter(
    (n) => (n.kind === "lesson" || n.kind === "checkpoint") && n.order >= current.order && n.order < node.order && n.state !== "done",
  ).length;
}

export function PathPanel({ node, nodes, current, mastery, lessonsPerDay, onStart, onWear }: Props) {
  const tint = TINTS[node.unit.tint];
  const away = stopsAway(node, nodes, current);
  const days = Math.max(1, Math.ceil(away / Math.max(lessonsPerDay, 1)));
  const steps = node.routine?.steps.length ?? 0;

  return (
    <article className="hf-panel relative overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-28 opacity-70"
        style={{ background: `linear-gradient(160deg, ${tint.jelly[0]}, transparent 75%)` }}
        aria-hidden
      />
      <div className="relative flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-ink shadow-soft">
            unit {node.unitIndex + 1} · {node.unit.title}
          </span>
          <span className="rounded-full bg-ink/80 px-2.5 py-1 text-white">{KIND_LABEL[node.kind]}</span>
          {node.state === "done" && <span className="rounded-full bg-accent-mint px-2.5 py-1 text-ink">done ✓</span>}
        </div>

        {node.kind === "milestone" ? (
          <>
            <div className="flex items-center gap-4">
              <div className="grid h-28 w-28 shrink-0 place-items-center rounded-[2rem] bg-white/80 shadow-depth">
                <BuddyFigure size={96} act={node.state === "done" ? "dance" : "idle"} face="happy" wear={node.unit.reward.accessory} />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight">{node.unit.title}, complete</h3>
                <p className="mt-1 text-sm text-ink-soft">
                  reward: hiffy gets <span className="font-semibold text-ink">{node.unit.reward.name}</span> to wear.
                </p>
              </div>
            </div>
            {node.state === "done" ? (
              <Button onClick={onWear} variant="accent">
                put it on hiffy
              </Button>
            ) : (
              <p className="rounded-2xl bg-surface-muted/80 px-4 py-3 text-sm text-ink-soft">{node.needs}</p>
            )}
          </>
        ) : (
          <>
            <div>
              <h3 className="font-display text-2xl font-bold leading-tight">{node.routine?.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{node.routine?.description}</p>
            </div>

            <dl className="grid grid-cols-3 gap-2 text-center">
              <Meta label="steps" value={String(steps)} />
              <Meta label="about" value={`${minutesFor(node)} min`} />
              <Meta label="up to" value={`+${steps * 10} xp`} />
            </dl>

            {node.newSigns.length > 0 && (
              <SignRow title="new signs" signs={node.newSigns} mastery={mastery} accent={tint.stroke} />
            )}
            {node.reviewSigns.length > 0 && (
              <SignRow title={node.kind === "checkpoint" ? "you'll be tested on" : "practising again"} signs={node.reviewSigns} mastery={mastery} accent={tint.stroke} />
            )}

            {node.state === "locked" ? (
              <div className="flex flex-col gap-2 rounded-2xl bg-surface-muted/80 p-4 text-sm">
                <p className="font-medium text-ink">{node.needs}</p>
                {away > 0 && (
                  <p className="text-ink-soft">
                    {away} stop{away === 1 ? "" : "s"} away, so about {days} day{days === 1 ? "" : "s"} at your pace.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onStart(node)}
                  className="mt-1 w-fit text-xs font-semibold text-ink-soft underline decoration-dotted underline-offset-4 hover:text-ink"
                >
                  jump ahead anyway
                </button>
              </div>
            ) : (
              <Button onClick={() => onStart(node)} size="lg" variant={node.state === "done" ? "ghost" : "primary"}>
                {node.state === "done" ? "play it again" : node.kind === "checkpoint" ? "start the checkpoint" : "start lesson"}
              </Button>
            )}
          </>
        )}
      </div>
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/80 px-2 py-2.5 shadow-soft ring-1 ring-ink/5">
      <dd className="font-display text-base font-bold">{value}</dd>
      <dt className="text-[11px] text-ink-faint">{label}</dt>
    </div>
  );
}

function SignRow({ title, signs, mastery, accent }: { title: string; signs: string[]; mastery: Record<string, Mastery>; accent: string }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-ink-soft">{title}</p>
      <ul className="flex flex-wrap gap-2">
        {signs.map((s) => {
          const stars = starsFor(mastery[s]);
          return (
            <li key={s} className="flex items-center gap-2 rounded-2xl bg-white/90 py-1.5 pl-1.5 pr-3 shadow-soft ring-1 ring-ink/5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-surface-muted p-1">
                <HandGlyph sign={s} stroke={accent} dot={accent} width={3.2} />
              </span>
              <span className="text-sm font-medium">
                {signTitle(s)}
                {signGloss(s) && <span className="ml-1 text-xs font-normal text-ink-faint">({signGloss(s)})</span>}
              </span>
              {stars > 0 && <span className="text-xs text-[#e0a800]">{"★".repeat(stars)}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
