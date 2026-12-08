"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { HandGlyph, TINTS } from "@/components/depth/Squircle3D";
import { starsFor, type Mastery } from "@/lib/journey";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import type { Accessory, PathNode } from "./curriculum";

const TILT = 58;
const STEP = 170;
const SCENE_FOCUS = 0.7;

type Placed = PathNode & { x: number; y: number };

type Props = {
  nodes: PathNode[];
  selectedId: string | null;
  currentId: string | null;
  mastery: Record<string, Mastery>;
  wearing: Accessory | null;
  onSelect: (node: PathNode) => void;
  /** bump this to fly the camera back to the current stop */
  homeSignal?: number;
};

function lessonStars(node: PathNode, mastery: Record<string, Mastery>): number {
  if (node.state !== "done" || !node.routine) return 0;
  const stars = node.routine.steps.map((s) => starsFor(mastery[s.gesture_id]));
  return Math.max(1, Math.min(...stars));
}

/** smooth road through the points (catmull-rom turned into cubic curves) */
function roadPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function PathWorld({ nodes, selectedId, currentId, mastery, wearing, onSelect, homeSignal = 0 }: Props) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(820);
  const [sceneH, setSceneH] = useState(620);

  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
      setSceneH(Math.round(entry.contentRect.height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // lay the road out from the bottom of the world upward: the future is far away
  const { placed, worldH, units } = useMemo(() => {
    const amp = Math.min(220, width * 0.27);
    const mains = nodes.filter((n) => n.kind !== "side");
    const total = mains.length * STEP + mains.filter((n) => n.kind === "milestone").length * 90 + 900;
    const out: Placed[] = [];
    let y = total - 380;
    let k = 0;
    const byId = new Map<string, Placed>();
    for (const n of nodes) {
      if (n.kind === "side") {
        const anchor = out[out.length - 1];
        const side = Math.sin(k * 0.62) > 0 ? -1 : 1;
        const p = { ...n, x: anchor.x + side * Math.min(190, width * 0.24), y: anchor.y - STEP * 0.45 };
        out.push(p);
        byId.set(n.id, p);
        continue;
      }
      if (n.kind === "milestone") y -= 60;
      const p = { ...n, x: width / 2 + Math.sin(k * 0.62) * amp, y };
      out.push(p);
      byId.set(n.id, p);
      y -= n.kind === "milestone" ? STEP + 60 : STEP;
      k++;
    }
    const unitZones: { id: string; title: string; index: number; tint: PathNode["unit"]["tint"]; top: number; bottom: number }[] = [];
    for (const p of out) {
      const z = unitZones.find((u) => u.id === p.unit.id);
      if (z) {
        z.top = Math.min(z.top, p.y);
        z.bottom = Math.max(z.bottom, p.y);
      } else unitZones.push({ id: p.unit.id, title: p.unit.title, index: p.unitIndex, tint: p.unit.tint, top: p.y, bottom: p.y });
    }
    return { placed: out, worldH: total, units: unitZones };
  }, [nodes, width]);

  const mains = placed.filter((p) => p.kind !== "side");
  const current = placed.find((p) => p.id === currentId) ?? mains[mains.length - 1];
  const doneUpTo = mains.findIndex((p) => p.id === current?.id);

  const minCam = (mains[mains.length - 1]?.y ?? 0) - 40;
  const maxCam = (mains[0]?.y ?? 0) + 60;
  const clamp = useCallback((v: number) => Math.min(maxCam, Math.max(minCam, v)), [minCam, maxCam]);

  const [cam, setCam] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const camY = clamp(cam ?? current?.y ?? 0);

  // fly home when the current stop changes or someone asks
  useEffect(() => {
    if (current) setCam(current.y);
  }, [current?.id, homeSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  // scroll along the road while the pointer is over it, but let the page
  // scroll once you hit either end
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const next = clamp(camY - e.deltaY * 0.9);
      if (next === camY) return;
      e.preventDefault();
      setCam(next);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [camY, clamp]);

  const drag = useRef<{ y: number; cam: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { y: e.clientY, cam: camY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dy) > 6) {
      d.moved = true;
      setDragging(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (d.moved) setCam(clamp(d.cam - dy * 2.2));
  };
  const endDrag = () => {
    setTimeout(() => setDragging(false), 0);
    drag.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      setCam(clamp(camY - STEP));
    } else if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      setCam(clamp(camY + STEP));
    } else if (e.key === "Home" && current) {
      e.preventDefault();
      setCam(current.y);
    }
  };

  const choose = (p: Placed) => {
    if (drag.current?.moved || dragging) return;
    setCam(p.y);
    onSelect(p);
  };

  const road = roadPath(mains.map((p) => ({ x: p.x, y: p.y })));
  const walked = roadPath(mains.slice(0, Math.max(doneUpTo, 0) + 1).map((p) => ({ x: p.x, y: p.y })));

  const worldStyle: CSSProperties = {
    width,
    height: worldH,
    transformOrigin: `50% ${camY}px`,
    transform: `translate3d(0, ${sceneH * SCENE_FOCUS - camY}px, 0) rotateX(${TILT}deg)`,
    transition: dragging ? "none" : "transform 650ms cubic-bezier(0.22, 0.8, 0.3, 1)",
  };

  // only stand up the things near the camera
  const visible = (y: number) => y < camY + 700 && y > camY - 2600;

  return (
    <div className="relative">
      <div
        ref={sceneRef}
        className={`hf-path-scene relative h-[560px] overflow-hidden rounded-[2rem] md:h-[640px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        tabIndex={0}
        role="region"
        aria-label="your learning path. use the arrow keys to travel along it."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="hf-path-sky" aria-hidden />
        <div className="hf-path-world" style={worldStyle}>
          {/* each unit gets its own patch of colour on the ground */}
          {units.map((u) => (
            <div
              key={u.id}
              className="hf-path-zone"
              aria-hidden
              style={{
                top: u.top - 120,
                height: u.bottom - u.top + 240,
                background: `radial-gradient(closest-side, ${TINTS[u.tint].glow.replace(/[\d.]+\)$/, "0.32)")}, transparent)`,
              }}
            />
          ))}
          {units.map((u) => (
            <p key={`${u.id}-label`} className="hf-path-ground-text" style={{ top: u.bottom + 70 }} aria-hidden>
              <span>unit {u.index + 1}</span>
              {u.title}
            </p>
          ))}

          <svg className="absolute inset-0" width={width} height={worldH} aria-hidden>
            <path d={road} className="hf-road-edge" />
            <path d={road} className="hf-road" />
            <path d={road} className="hf-road-line" />
            {walked && <path d={walked} className="hf-road-walked" />}
            {placed
              .filter((p) => p.kind === "side")
              .map((p) => {
                const anchor = mains.filter((m) => m.order <= p.order).pop();
                if (!anchor) return null;
                return (
                  <path
                    key={`side-${p.id}`}
                    d={`M ${anchor.x} ${anchor.y} Q ${(anchor.x + p.x) / 2} ${anchor.y - 20}, ${p.x} ${p.y}`}
                    className="hf-road-side"
                  />
                );
              })}
          </svg>

          {current && <div className="hf-path-pulse" style={{ left: current.x, top: current.y }} aria-hidden />}

          {placed.filter((p) => visible(p.y)).map((p) => (
            <div key={p.id} className="hf-billboard" style={{ left: p.x, top: p.y }}>
              <div className="hf-billboard-up" style={{ transform: `translate(-50%, -100%) rotateX(${-TILT}deg)` }}>
                <Stop
                  node={p}
                  selected={p.id === selectedId}
                  current={p.id === current?.id}
                  stars={lessonStars(p, mastery)}
                  wearing={wearing}
                  onClick={() => choose(p)}
                />
              </div>
              <div className="hf-stop-shadow" aria-hidden />
            </div>
          ))}
        </div>
        <div className="hf-path-fog" aria-hidden />

        <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1 text-xs text-ink-soft md:left-6 md:top-6">
          <span className="rounded-full bg-white/80 px-3 py-1 font-medium shadow-soft backdrop-blur">
            scroll or drag to travel
          </span>
        </div>
      </div>

      <UnitRail
        units={units}
        camY={camY}
        onJump={(y) => setCam(clamp(y))}
        onHome={() => current && setCam(current.y)}
      />
    </div>
  );
}

function UnitRail({
  units,
  camY,
  onJump,
  onHome,
}: {
  units: { id: string; title: string; index: number; tint: PathNode["unit"]["tint"]; top: number; bottom: number }[];
  camY: number;
  onJump: (y: number) => void;
  onHome: () => void;
}) {
  return (
    <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl bg-white/85 p-1.5 shadow-lifted backdrop-blur md:right-4">
      {[...units].reverse().map((u) => {
        const here = camY <= u.bottom + 90 && camY >= u.top - 90;
        return (
          <button
            key={u.id}
            type="button"
            onClick={() => onJump(u.bottom)}
            title={`unit ${u.index + 1}: ${u.title}`}
            aria-label={`jump to unit ${u.index + 1}, ${u.title}`}
            className={`grid h-8 w-8 place-items-center rounded-xl text-xs font-bold transition ${
              here ? "scale-110 text-ink shadow-soft" : "text-ink-soft hover:bg-surface-muted"
            }`}
            style={here ? { background: `linear-gradient(150deg, ${TINTS[u.tint].jelly[0]}, ${TINTS[u.tint].jelly[1]})` } : undefined}
          >
            {u.index + 1}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onHome}
        aria-label="back to where i am"
        title="back to where i am"
        className="mt-1 grid h-8 w-8 place-items-center rounded-xl bg-ink text-white"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
          <circle cx="7" cy="7" r="2.4" fill="currentColor" />
          <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
    </div>
  );
}

function Stop({
  node,
  selected,
  current,
  stars,
  wearing,
  onClick,
}: {
  node: Placed;
  selected: boolean;
  current: boolean;
  stars: number;
  wearing: Accessory | null;
  onClick: () => void;
}) {
  const tint = TINTS[node.unit.tint];
  const locked = node.state === "locked";
  const done = node.state === "done";
  const sign = node.newSigns[0] ?? node.reviewSigns[0];

  if (node.kind === "milestone") {
    return (
      <button type="button" onClick={onClick} className={`hf-gate ${locked ? "hf-gate-locked" : ""} ${selected ? "hf-stop-selected" : ""}`} aria-label={`milestone: ${node.unit.title}. reward: ${node.unit.reward.name}`}>
        <span className="hf-gate-pillar" style={{ background: `linear-gradient(180deg, ${tint.jelly[0]}, ${tint.jelly[1]})` }} />
        <span className="hf-gate-banner">
          <BuddyFigure size={46} face={done ? "happy" : "open"} act={done ? "dance" : "idle"} wear={node.unit.reward.accessory} />
          <span className="flex flex-col items-start leading-tight">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">milestone</span>
            <span className="font-display text-sm font-bold">{node.unit.reward.name}</span>
          </span>
          {done && <span className="hf-gate-check">✓</span>}
        </span>
        <span className="hf-gate-pillar" style={{ background: `linear-gradient(180deg, ${tint.jelly[0]}, ${tint.jelly[1]})` }} />
      </button>
    );
  }

  const size = node.kind === "checkpoint" ? 88 : node.kind === "side" ? 56 : current ? 84 : 68;
  return (
    <div className="flex flex-col items-center">
      {done && stars > 0 && (
        <span className="mb-1 flex gap-0.5 text-sm drop-shadow" aria-hidden>
          {[1, 2, 3].map((i) => (
            <span key={i} className={i <= stars ? "text-[#ffc941]" : "text-white/70"}>★</span>
          ))}
        </span>
      )}
      {current && (
        <span className="hf-stop-flag mb-2">
          {node.kind === "checkpoint" ? "checkpoint!" : "start here"}
        </span>
      )}
      <div className="relative flex items-end">
        {current && (
          <span className="pointer-events-none absolute -left-16 bottom-0">
            <BuddyFigure size={64} act="wave" face="happy" wear={wearing} />
          </span>
        )}
        <button
          type="button"
          onClick={onClick}
          aria-label={`${node.routine?.name ?? node.id}${done ? ", done" : locked ? ", locked" : ""}`}
          className={`hf-stop hf-stop-${node.kind} ${locked ? "hf-stop-locked" : ""} ${done ? "hf-stop-done" : ""} ${selected ? "hf-stop-selected" : ""}`}
          style={
            {
              width: size,
              height: size,
              "--stop-face": done ? `linear-gradient(160deg, ${tint.jelly[0]}, ${tint.jelly[1]})` : locked ? "linear-gradient(160deg,#f1eff6,#dcd9e6)" : `linear-gradient(160deg, #ffffff, ${tint.face})`,
              "--stop-edge": locked ? "#c4c0d2" : tint.jelly[1],
              "--stop-glow": tint.glow,
            } as CSSProperties
          }
        >
          {locked ? (
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="text-ink-faint">
              <rect x="4" y="10" width="14" height="9" rx="2.5" fill="currentColor" />
              <path d="M7.5 10V7.5a3.5 3.5 0 0 1 7 0V10" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
          ) : node.kind === "checkpoint" ? (
            <span className="text-3xl" aria-hidden>🏆</span>
          ) : sign ? (
            <span className="block h-[70%] w-[70%]">
              <HandGlyph sign={sign} stroke={done ? "#ffffff" : tint.stroke} dot={done ? "#ffffff" : tint.dot} width={3} />
            </span>
          ) : null}
        </button>
      </div>
      <span className={`hf-stop-label ${current || selected ? "hf-stop-label-on" : ""}`}>
        {node.kind === "side" ? "side road · " : ""}
        {node.routine?.name}
      </span>
    </div>
  );
}
