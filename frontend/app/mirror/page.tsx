"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/Button";
import { NightStage } from "@/components/depth/NightStage";
import { HandModePicker } from "@/components/HandModePicker";
import { PageIntro } from "@/components/PageIntro";
import { useHandMode } from "@/lib/hand-mode";
import { starsFor, useMyMastery } from "@/lib/journey";
import { CameraMessage } from "@/modules/camera/CameraMessage";
import { useCamera } from "@/modules/camera/useCamera";
import { AccuracyBadge } from "@/modules/mirror/AccuracyBadge";
import { CoachHint } from "@/modules/mirror/CoachHint";
import { SignPicker } from "@/modules/mirror/SignPicker";
import { SkeletonOverlay, toOverlayHands } from "@/modules/mirror/SkeletonOverlay";
import { isTwoHand, SIGN_CATEGORIES, signHint, signTitle, type SignId } from "@/modules/mirror/signs";
import { useHandTracker } from "@/modules/mirror/useHandTracker";
import { useLockIn } from "@/modules/mirror/useLockIn";

function nextIn(id: SignId, random: boolean): SignId {
  const group = SIGN_CATEGORIES.find((c) => c.ids.includes(id)) ?? SIGN_CATEGORIES[0];
  const ids = group.ids;
  if (random) {
    const others = ids.filter((x) => x !== id);
    return others[Math.floor(Math.random() * others.length)] ?? id;
  }
  return ids[(ids.indexOf(id) + 1) % ids.length];
}

export default function MirrorPage() {
  const camera = useCamera();
  const [signId, setSignId] = useState<SignId>("hello");
  const handMode = useHandMode((s) => s.mode);
  const [surprise, setSurprise] = useState(false);
  const mastery = useMyMastery();

  const tracker = useHandTracker({
    videoRef: camera.videoRef,
    gestureId: signId,
    handMode,
    enabled: camera.live,
  });

  const onLocked = useCallback(() => {
    if (surprise) window.setTimeout(() => setSignId((id) => nextIn(id, true)), 1200);
  }, [surprise]);

  const lock = useLockIn({
    frame: tracker.frame,
    signId,
    band: tracker.frame.result?.band ?? null,
    accuracy: tracker.frame.result?.accuracy ?? 0,
    active: camera.live && tracker.status === "ready",
    onLocked,
  });
  const stars = starsFor(mastery[signId]);

  const twoHands = isTwoHand(signId);
  const hasHand = tracker.frame.landmarks != null;
  const pickerNote =
    twoHands && handMode === "both"
      ? "this sign uses both hands. show both, and either one can lead."
      : twoHands
        ? `practising the moving hand of a two-hand sign with your ${handMode} hand.`
        : null;

  return (
    <div className="container-page flex flex-col gap-8 py-12">
      <PageIntro
        eyebrow="practice"
        title="sign, see, adjust"
        body="pick a sign and hold it up to the camera. your hand turns green when it's right, the ring fills while you hold it, and every lock-in can earn a star."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#15122b] shadow-lifted ring-1 ring-ink/10">
            <div className="relative aspect-video w-full">
              <video
                ref={camera.videoRef}
                playsInline
                muted
                className={`h-full w-full -scale-x-100 object-cover transition-opacity ${
                  camera.live ? "opacity-100" : "opacity-0"
                }`}
              />
              {camera.live && (
                <SkeletonOverlay
                  hands={toOverlayHands(tracker.frame.hands)}
                  ignored={tracker.frame.ignored}
                />
              )}
              {!camera.live && (
                <div className="absolute inset-0 grid place-items-center text-white">
                  <NightStage pieces="few" />
                  <div className="relative">
                    <CameraMessage state={camera.state} error={camera.error} />
                  </div>
                </div>
              )}

              {camera.live && (
                <div className="absolute right-4 top-4 flex items-center gap-2">
                  {lock.combo > 1 && (
                    <span key={lock.combo} className="hf-combo">
                      combo ×{lock.combo}
                    </span>
                  )}
                  <LockRing progress={lock.progress} stars={stars} />
                </div>
              )}

              {lock.flash && (
                <div key={lock.flash.at} className="hf-lock-flash pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="flex flex-col items-center gap-2 rounded-3xl bg-white/95 px-8 py-5 text-center shadow-lifted">
                    <p className="font-display text-3xl font-bold">
                      {lock.flash.combo >= 5 ? "on fire!" : lock.flash.gained ? "new star!" : "locked in!"}
                    </p>
                    <p className="text-2xl tracking-wider" aria-label={`${lock.flash.stars} of 3 stars`}>
                      <span className="text-[#ffc941]">{"★".repeat(lock.flash.stars)}</span>
                      <span className="text-ink/15">{"★".repeat(3 - lock.flash.stars)}</span>
                    </p>
                  </div>
                </div>
              )}

              {camera.live && (
                <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                  <AccuracyBadge
                    result={tracker.frame.result}
                    tracking={tracker.status === "ready" && hasHand}
                  />
                  {tracker.status === "loading" && (
                    <span className="rounded-full bg-black/40 px-3 py-1 text-xs text-white">
                      warming up the hand tracker…
                    </span>
                  )}
                  {tracker.status === "error" && (
                    <span className="rounded-full bg-[#ff8fa3]/90 px-3 py-1 text-xs text-ink">
                      the hand tracker didn&apos;t load, refresh to retry
                    </span>
                  )}
                </div>
              )}

              <p className="absolute bottom-3 right-4 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs text-white/90 backdrop-blur">
                <span className="text-white/60">trying</span>
                <span className="font-semibold">{signTitle(signId)}</span>
                {twoHands && <span className="rounded-full bg-white/15 px-1.5">two hands</span>}
              </p>
            </div>
          </div>

          <div className="hf-panel flex flex-wrap items-center justify-between gap-4 p-4">
            <HandModePicker note={pickerNote} />
            <div className="flex flex-wrap items-center gap-2">
              {camera.live && (
                <>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1 text-sm text-ink-soft hover:text-ink">
                    <input
                      type="checkbox"
                      checked={surprise}
                      onChange={(e) => setSurprise(e.target.checked)}
                      className="h-4 w-4 accent-[#ff7049]"
                    />
                    surprise me after each one
                  </label>
                  <Button onClick={() => setSignId((id) => nextIn(id, false))} variant="ghost" size="sm">
                    next sign →
                  </Button>
                </>
              )}
              {camera.live ? (
                <Button onClick={camera.stop} variant="dark" size="sm">
                  stop camera
                </Button>
              ) : (
                <Button onClick={camera.start} disabled={camera.state === "requesting"} data-tour="camera-start">
                  {camera.state === "requesting" ? "opening…" : "turn on camera"}
                </Button>
              )}
            </div>
          </div>

          {camera.live ? (
            <CoachHint
              result={tracker.frame.result}
              hasHand={hasHand}
              gestureHint={signHint(signId)}
              note={tracker.frame.note}
              mode={handMode}
            />
          ) : (
            <div className="hf-panel p-5 text-sm text-ink-soft">
              <p className="font-display text-base font-semibold text-ink">how to sign {signTitle(signId)}</p>
              <p className="mt-1">{signHint(signId)}</p>
              <p className="mt-3 rounded-2xl bg-surface-muted/70 px-3 py-2 text-xs">
                hold the shape steady and the ring in the corner fills up. fill it to lock the sign in and
                earn stars: one for landing it, three for a really clean one.
              </p>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24">
          <SignPicker active={signId} onChange={setSignId} />
        </div>
      </div>
    </div>
  );
}

function LockRing({ progress, stars }: { progress: number; stars: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-16 w-16 place-items-center rounded-full bg-black/45 backdrop-blur" aria-label={`hold to lock in, ${Math.round(progress * 100)}%`}>
      <svg width="64" height="64" viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="url(#hf-lock-grad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - progress)}
          style={{ transition: "stroke-dashoffset 200ms linear" }}
        />
        <defs>
          <linearGradient id="hf-lock-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd25e" />
            <stop offset="1" stopColor="#ff7049" />
          </linearGradient>
        </defs>
      </svg>
      <span className="relative text-[11px] font-bold leading-none tracking-tight text-white">
        <span className="text-[#ffc941]">{"★".repeat(stars)}</span>
        <span className="text-white/30">{"★".repeat(3 - stars)}</span>
      </span>
    </div>
  );
}
