"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { HandModePicker } from "@/components/HandModePicker";
import { PageIntro } from "@/components/PageIntro";
import { useHandMode } from "@/lib/hand-mode";
import { useAppStore } from "@/lib/store";
import { CameraMessage } from "@/modules/camera/CameraMessage";
import { useCamera } from "@/modules/camera/useCamera";
import { AccuracyBadge } from "@/modules/mirror/AccuracyBadge";
import { CoachHint } from "@/modules/mirror/CoachHint";
import { SignPicker } from "@/modules/mirror/SignPicker";
import { SkeletonOverlay, toOverlayHands } from "@/modules/mirror/SkeletonOverlay";
import { isTwoHand, signHint, signTitle, type SignId } from "@/modules/mirror/signs";
import { useHandTracker } from "@/modules/mirror/useHandTracker";

export default function MirrorPage() {
  const camera = useCamera();
  const [signId, setSignId] = useState<SignId>("hello");
  const handMode = useHandMode((s) => s.mode);
  const setMascotMood = useAppStore((s) => s.setMascotMood);

  const tracker = useHandTracker({
    videoRef: camera.videoRef,
    gestureId: signId,
    handMode,
    enabled: camera.live,
  });

  // the buddy claps once each time the shape lands, not on every frame
  const band = tracker.frame.result?.band ?? null;
  const lastBandRef = useRef<string | null>(null);
  useEffect(() => {
    if (band === "correct" && lastBandRef.current !== "correct") setMascotMood("happy");
    lastBandRef.current = band;
  }, [band, setMascotMood]);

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
        body="pick any sign and hold it up to the camera. your hand turns green when the shape is right, and the coach points out the finger to fix."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-3xl border border-ink/5 bg-ink shadow-lifted">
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
                <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-ink via-ink to-brand-700 text-white">
                  <CameraMessage state={camera.state} error={camera.error} />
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

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-ink/10 bg-white/90 p-4 shadow-soft backdrop-blur">
            <HandModePicker note={pickerNote} />
            {camera.live ? (
              <Button onClick={camera.stop} variant="ghost">
                stop camera
              </Button>
            ) : (
              <Button onClick={camera.start} disabled={camera.state === "requesting"} data-tour="camera-start">
                {camera.state === "requesting" ? "opening…" : "turn on camera"}
              </Button>
            )}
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
            <div className="rounded-3xl border border-ink/5 bg-white/80 p-5 text-sm text-ink-soft shadow-soft">
              <p className="font-display text-base font-semibold text-ink">how to sign {signTitle(signId)}</p>
              <p className="mt-1">{signHint(signId)}</p>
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
