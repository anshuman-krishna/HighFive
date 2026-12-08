"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";
import { NightStage } from "@/components/depth/NightStage";
import { HandModePicker } from "@/components/HandModePicker";
import { useHandMode } from "@/lib/hand-mode";
import { useCamera } from "@/modules/camera/useCamera";
import { SkeletonOverlay, toOverlayHands } from "@/modules/mirror/SkeletonOverlay";
import { signTitle } from "@/modules/mirror/signs";
import { useLiveDetector } from "@/modules/live/useLiveDetector";
import { usePhraseBuilder } from "@/modules/live/usePhraseBuilder";
import { useSpeech } from "@/modules/live/useSpeech";

export default function LivePage() {
  const camera = useCamera();
  const { videoRef } = camera;
  const cameraState = camera.state;
  const handMode = useHandMode((s) => s.mode);

  const detector = useLiveDetector({
    videoRef,
    enabled: camera.live,
    handMode,
  });

  const builder = usePhraseBuilder();
  const speech = useSpeech(builder.phrase);

  useEffect(() => {
    const match = detector.frame.match;
    builder.feed(match?.gestureId ?? null, performance.now());
  }, [detector.frame.match, builder]);

  const match = detector.frame.match;
  const hasHand = detector.frame.hands.length > 0;
  const phraseText = builder.phrase.map((g) => signTitle(g)).join("  ");

  return (
    <div className="relative isolate flex min-h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-[#15122b] text-white">
      <NightStage pieces={cameraState === "live" ? "none" : "all"} />
      <div className="relative flex flex-1 flex-col">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 h-full w-full -scale-x-100 object-cover transition-opacity ${
            cameraState === "live" ? "opacity-60" : "opacity-0"
          }`}
        />

        {cameraState === "live" && (
          <SkeletonOverlay
            hands={toOverlayHands(detector.frame.hands).map((h) => ({ ...h, band: match ? h.band : "partial" }))}
            ignored={detector.frame.ignored}
          />
        )}

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10">
          {cameraState !== "live" && (
            <div className="flex flex-col items-center gap-4">
              <h1 className="font-display text-3xl font-bold">live mode</h1>
              <p className="max-w-md text-center text-white/60">
                sign freely and HighFive turns your signs into a sentence as you go. two-hand signs
                work too.
              </p>
              <HandModePicker tone="dark" className="items-center text-center" />
              <Button
                onClick={camera.start}
                size="lg"
                disabled={cameraState === "requesting"}
              >
                {cameraState === "requesting" ? "opening camera…" : "start camera"}
              </Button>
              {camera.error && <p className="max-w-sm text-center text-sm text-accent-peach">{camera.error}</p>}
            </div>
          )}

          {cameraState === "live" && (
            <>
              <div className="flex flex-col items-center gap-2">
                <p className="text-xs font-semibold text-white/40">
                  {detector.frame.wrongHand
                    ? `watching your ${handMode} hand only`
                    : hasHand
                      ? match
                        ? "i see"
                        : "keep going, no clear match yet"
                      : "show your hands"}
                </p>
                <p className="font-display text-5xl font-bold tracking-tight md:text-7xl">
                  {match ? signTitle(match.gestureId) : "-"}
                </p>
                {match && (
                  <p className="text-sm text-white/50">
                    {Math.round(match.accuracy * 100)}% sure
                  </p>
                )}
                {builder.stableGesture && (
                  <span className="mt-1 rounded-full bg-accent-mint/80 px-3 py-1 text-xs font-medium text-ink">
                    locked
                  </span>
                )}
              </div>

              <div className="w-full max-w-3xl rounded-2xl bg-white/5 px-6 py-4 backdrop-blur-sm">
                <p className="text-xs font-semibold text-white/30">phrase</p>
                <p className="mt-2 min-h-[2rem] font-display text-2xl font-medium md:text-3xl">
                  {phraseText || "start signing to build a sentence…"}
                </p>
              </div>

              <HandModePicker tone="dark" className="items-center text-center" />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button variant="ghost" size="sm" onClick={builder.removeLast}>
                  undo last
                </Button>
                <Button variant="ghost" size="sm" onClick={builder.clear}>
                  clear phrase
                </Button>
                <Button variant="ghost" size="sm" onClick={camera.stop}>
                  stop camera
                </Button>
                {speech.supported && (
                  <Button variant="ghost" size="sm" onClick={speech.toggle}>
                    {speech.enabled ? "voice: on" : "voice: off"}
                  </Button>
                )}
                {speech.supported && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={speech.speakPhrase}
                    disabled={builder.phrase.length === 0}
                  >
                    speak sentence
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
