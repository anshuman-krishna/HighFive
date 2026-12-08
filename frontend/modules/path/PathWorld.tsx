"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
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
  /** arrow keys stay active while focus or clicks are inside this element */
  keyScope?: RefObject<HTMLElement | null>;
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

// camera rig. the css below and the projection maths share these numbers
const PERSPECTIVE = 1100;
const ORIGIN_Y = 0.08;
const RAD = (TILT * Math.PI) / 180;

type Zone = { id: string; title: string; index: number; tint: PathNode["unit"]["tint"]; top: number; bottom: number };

export function PathWorld({ nodes, selectedId, currentId, mastery, wearing, onSelect, homeSignal = 0, keyScope }: Props) {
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
    const total = mains.length * STEP + mains.filter((n) => n.kind === "milestone").length * 120 + 900;
    const out: Placed[] = [];
    let y = total - 380;
    let k = 0;
    for (const n of nodes) {
      if (n.kind === "side") {
        const anchor = out.filter((o) => o.kind !== "side").pop() ?? out[out.length - 1];
        const side = Math.sin(k * 0.62) > 0 ? -1 : 1;
        out.push({ ...n, x: anchor.x + side * Math.min(200, width * 0.25), y: anchor.y - STEP * 0.5 });
        continue;
      }
      // milestones get a clear patch of road on both sides so the gate never crowds a stop
      if (n.kind === "milestone") y -= 75;
      out.push({ ...n, x: n.kind === "milestone" ? width / 2 : width / 2 + Math.sin(k * 0.62) * amp, y });
      y -= n.kind === "milestone" ? STEP + 75 : STEP;
      k++;
    }
    const unitZones: Zone[] = [];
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
  const clampRef = useRef(clamp);
  clampRef.current = clamp;

  // the camera eases toward a target every frame, so wheel, trackpad,
  // drag and keys all feel like the same smooth thing
  const [cam, setCam] = useState(() => current?.y ?? 0);
  const camRef = useRef(cam);
  const targetRef = useRef(cam);
  const rafRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const run = useCallback(() => {
    if (rafRef.current != null) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const target = targetRef.current;
      const from = camRef.current;
      const next = from + (target - from) * (1 - Math.exp(-dt / 110));
      const done = Math.abs(target - next) < 0.4;
      camRef.current = done ? target : next;
      setCam(camRef.current);
      rafRef.current = done ? null : requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const goTo = useCallback(
    (y: number, instant = false) => {
      targetRef.current = clampRef.current(y);
      if (instant) {
        camRef.current = targetRef.current;
        setCam(targetRef.current);
        return;
      }
      run();
    },
    [run],
  );

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    },
    [],
  );

  // keep the camera inside the road when the layout changes size
  useEffect(() => {
    goTo(targetRef.current, true);
  }, [minCam, maxCam, goTo]);

  // fly home when the current stop changes or someone asks
  useEffect(() => {
    if (current) goTo(current.y);
  }, [current?.id, homeSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  // trackpads send a long tail of momentum events. once a gesture starts
  // moving the camera it owns the whole gesture, so the page never jumps
  // halfway through a swipe. a fresh gesture at either end scrolls the page.
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    let owning = false;
    let lastAt = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch to zoom stays with the browser
      const now = performance.now();
      const fresh = now - lastAt > 220;
      lastAt = now;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? sceneH : 1;
      const dy = e.deltaY * unit;
      const target = clampRef.current(targetRef.current - dy * 0.85);
      const moves = target !== targetRef.current;
      if (fresh) owning = moves;
      if (!owning) return;
      e.preventDefault();
      if (moves) goTo(target);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [goTo, sceneH]);

  const drag = useRef<{ y: number; cam: number; moved: boolean; id: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { y: e.clientY, cam: targetRef.current, moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dy) > 6) {
      d.moved = true;
      setDragging(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (d.moved) goTo(d.cam - dy * 2);
  };
  const endDrag = () => {
    window.setTimeout(() => setDragging(false), 0);
    drag.current = null;
  };

  // arrow keys walk the selection along the road, stop by stop
  const order = placed;
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;
  const step = useCallback(
    (dir: 1 | -1) => {
      const idx = order.findIndex((p) => p.id === (selectedRef.current ?? current?.id));
      const next = order[Math.max(0, Math.min(order.length - 1, (idx < 0 ? 0 : idx) + dir))];
      if (!next) return;
      onSelect(next);
      goTo(next.y);
      requestAnimationFrame(() => {
        sceneRef.current?.querySelector<HTMLElement>(`[data-stop="${next.id}"]`)?.focus({ preventScroll: true });
      });
    },
    [order, current?.id, onSelect, goTo],
  );

  // the keys work while you're using the path or the panel beside it, and
  // let go as soon as you click anywhere else
  const armed = useRef(false);
  useEffect(() => {
    const scope = () => keyScope?.current ?? sceneRef.current;
    const onDown = (e: PointerEvent) => {
      armed.current = !!scope()?.contains(e.target as Node);
    };
    const onFocus = (e: FocusEvent) => {
      if (scope()?.contains(e.target as Node)) armed.current = true;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!armed.current || e.altKey || e.metaKey || e.ctrlKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "PageUp") {
        e.preventDefault();
        goTo(targetRef.current - STEP * 3);
      } else if (e.key === "PageDown") {
        e.preventDefault();
        goTo(targetRef.current + STEP * 3);
      } else if (e.key === "Home" && current) {
        e.preventDefault();
        onSelect(current);
        goTo(current.y);
      }
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("focusin", onFocus);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("focusin", onFocus);
      window.removeEventListener("keydown", onKey);
    };
  }, [keyScope, step, goTo, current, onSelect]);

  const choose = (p: Placed) => {
    if (drag.current?.moved || dragging) return;
    armed.current = true;
    goTo(p.y);
    onSelect(p);
  };

  const road = roadPath(mains.map((p) => ({ x: p.x, y: p.y })));
  const walked = roadPath(mains.slice(0, Math.max(doneUpTo, 0) + 1).map((p) => ({ x: p.x, y: p.y })));

  const camY = cam;
  const worldStyle: CSSProperties = {
    width,
    height: worldH,
    transformOrigin: `50% ${camY}px`,
    transform: `translate3d(0, ${sceneH * SCENE_FOCUS - camY}px, 0) rotateX(${TILT}deg)`,
  };

  // where a spot on the ground lands on screen, the same maths the browser
  // does for the tilted world. stops are drawn flat on top in that spot, so
  // they never slice into the road the way upright 3d planes can.
  const ox = width / 2;
  const oy = sceneH * ORIGIN_Y;
  const project = (x: number, y: number) => {
    const dy = y - camY;
    const X = x;
    const Y = sceneH * SCENE_FOCUS + dy * Math.cos(RAD);
    const Z = dy * Math.sin(RAD);
    if (Z > PERSPECTIVE * 0.8) return null;
    const k = PERSPECTIVE / (PERSPECTIVE - Z);
    return { x: ox + (X - ox) * k, y: oy + (Y - oy) * k, k };
  };

  const billboards = placed
    .map((p) => ({ p, at: project(p.x, p.y) }))
    .filter((b): b is { p: Placed; at: { x: number; y: number; k: number } } => !!b.at && b.at.y > -60 && b.at.y < sceneH + 260);

  return (
    <div className="relative">
      <div
        ref={sceneRef}
        className={`hf-path-scene relative h-[560px] overflow-hidden rounded-[2rem] md:h-[640px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ perspective: `${PERSPECTIVE}px`, perspectiveOrigin: `50% ${ORIGIN_Y * 100}%` }}
        tabIndex={0}
        role="region"
        aria-label="your learning path. arrow keys move between stops."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="hf-path-sky" aria-hidden />
        <div className="hf-path-world" style={worldStyle} aria-hidden>
          {/* each unit gets its own patch of colour on the ground */}
          {units.map((u) => (
            <div
              key={u.id}
              className="hf-path-zone"
              style={{
                top: u.top - 120,
                height: u.bottom - u.top + 240,
                background: `radial-gradient(closest-side, ${TINTS[u.tint].glow.replace(/[\d.]+\)$/, "0.32)")}, transparent)`,
              }}
            />
          ))}
          {units.map((u) => (
            <p key={`${u.id}-label`} className="hf-path-ground-text" style={{ top: u.bottom + 70 }}>
              <span>unit {u.index + 1}</span>
              {u.title}
            </p>
          ))}

          <svg className="absolute inset-0" width={width} height={worldH}>
            {placed
              .filter((p) => p.kind === "side")
              .map((p) => {
                const anchor = mains.filter((m) => m.order <= p.order).pop();
                if (!anchor) return null;
                const d = `M ${anchor.x} ${anchor.y} Q ${(anchor.x + p.x) / 2} ${anchor.y - 20}, ${p.x} ${p.y}`;
                return (
                  <g key={`side-${p.id}`}>
                    <path d={d} className="hf-road-side-edge" />
                    <path d={d} className="hf-road-side" />
                  </g>
                );
              })}
            <path d={road} className="hf-road-edge" />
            <path d={road} className="hf-road" />
            <path d={road} className="hf-road-line" />
            {walked && <path d={walked} className="hf-road-walked" />}
            {placed
              .filter((p) => p.kind === "milestone")
              .map((p) => (
                <ellipse key={`plaza-${p.id}`} cx={p.x} cy={p.y} rx={150} ry={64} className="hf-road-plaza" />
              ))}
            {placed.map((p) => (
              <ellipse key={`shadow-${p.id}`} cx={p.x} cy={p.y} rx={p.kind === "milestone" ? 110 : 42} ry={p.kind === "milestone" ? 26 : 16} className="hf-road-shadow" />
            ))}
          </svg>

          {current && <div className="hf-path-pulse" style={{ left: current.x, top: current.y }} />}
        </div>

        {/* stops, sorted so the nearer ones always sit in front */}
        <div className="absolute inset-0 z-10">
          {billboards.map(({ p, at }) => (
            <div
              key={p.id}
              className="hf-billboard"
              style={{
                left: at.x,
                top: at.y,
                zIndex: Math.round(at.y) + 1000,
                transform: `translate(-50%, -100%) scale(${at.k.toFixed(4)})`,
                opacity: Math.max(0, Math.min(1, (at.k - 0.42) / 0.22)),
              }}
            >
              <Stop
                node={p}
                selected={p.id === selectedId}
                current={p.id === current?.id}
                stars={lessonStars(p, mastery)}
                wearing={wearing}
                onClick={() => choose(p)}
              />
            </div>
          ))}
        </div>
        <div className="hf-path-fog z-20" aria-hidden />

        <div className="pointer-events-none absolute left-4 top-4 z-30 flex flex-col gap-1 text-xs text-ink-soft md:left-6 md:top-6">
          <span className="hf-path-hint">
            <kbd>↑</kbd>
            <kbd>↓</kbd> or scroll to travel
          </span>
        </div>
      </div>

      <UnitRail units={units} camY={camY} onJump={(y) => goTo(y)} onHome={() => current && goTo(current.y)} />
    </div>
  );
}

function UnitRail({
  units,
  camY,
  onJump,
  onHome,
}: {
  units: Zone[];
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
      <button type="button" data-stop={node.id} onClick={onClick} className={`hf-gate ${locked ? "hf-gate-locked" : ""} ${selected ? "hf-stop-selected" : ""}`} aria-label={`milestone: ${node.unit.title}. reward: ${node.unit.reward.name}`}>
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
          data-stop={node.id}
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
