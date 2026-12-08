"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";
import { NightStage } from "@/components/depth/NightStage";
import { HandModePicker } from "@/components/HandModePicker";
import { useHandMode } from "@/lib/hand-mode";
import { useCamera } from "@/modules/camera/useCamera";
import { useSimonSays } from "@/modules/games/useSimonSays";
import { DEMO_LOOP_MS } from "@/modules/learning/adaptive";
import { DemoLoop } from "@/modules/learning/DemoLoop";
import { signHint, signTitle } from "@/modules/mirror/signs";
import { SkeletonOverlay, toOverlayHands } from "@/modules/mirror/SkeletonOverlay";
import { useHandTracker } from "@/modules/mirror/useHandTracker";

export default function PlayPage() {
  const camera = useCamera();
  const { videoRef } = camera;
  const cameraState = camera.state;
  const handMode = useHandMode((s) => s.mode);

  const game = useSimonSays();
  const { feed } = game;

  const tracker = useHandTracker({
    videoRef,
    gestureId: game.target?.id ?? "hello",
    handMode,
    enabled: cameraState === "live" && game.phase === "sign",
  });

  useEffect(() => {
    feed(tracker.frame.result);
  }, [tracker.frame, feed]);

  const target = game.target;
  const fraction = game.windowMs > 0 ? game.remainingMs / game.windowMs : 0;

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

        {cameraState === "live" && game.phase === "sign" && (
          <SkeletonOverlay hands={toOverlayHands(tracker.frame.hands)} ignored={tracker.frame.ignored} />
        )}

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 px-6 py-10">
          {cameraState !== "live" && (
            <div className="flex flex-col items-center gap-4">
              <h1 className="font-display text-3xl font-bold">simon says</h1>
              <p className="max-w-md text-center text-white/60">
                watch a sign, then repeat it before the timer runs out. rounds get
                faster, three misses ends the run.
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
              {game.phase !== "idle" && (
                <div className="flex items-center gap-5 text-xs font-semibold text-white/50">
                  <span>round {game.round}</span>
                  <span className="text-white">{game.score} pts</span>
                  <span className="flex gap-1 text-sm">
                    {Array.from({ length: game.maxLives }, (_, i) => (
                      <span
                        key={i}
                        className={i < game.lives ? "text-accent-peach" : "text-white/20"}
                      >
                        ♥
                      </span>
                    ))}
                  </span>
                  {game.best > 0 && <span>best {game.best}</span>}
                </div>
              )}

              {game.phase === "idle" && (
                <div className="flex flex-col items-center gap-4">
                  <h1 className="font-display text-4xl font-bold">simon says</h1>
                  <p className="max-w-md text-center text-white/60">
                    a sign appears for a few seconds, memorise it, then hold it on
                    camera before time runs out.
                  </p>
                  {game.best > 0 && (
                    <p className="text-xs font-semibold text-white/40">
                      best score · {game.best}
                    </p>
                  )}
                  <Button size="lg" onClick={game.start}>
                    start game
                  </Button>
                </div>
              )}

              {game.phase === "watch" && target && (
                <div className="flex w-full max-w-md flex-col items-center gap-4">
                  <p className="text-xs font-semibold text-white/40">
                    watch closely
                  </p>
                  <DemoLoop
                    gestureId={target.id}
                    title={signTitle(target.id)}
                    cadenceMs={DEMO_LOOP_MS}
                  />
                </div>
              )}

              {game.phase === "sign" && target && (
                <div className="flex w-full max-w-md flex-col items-center gap-4">
                  <p className="text-xs font-semibold text-white/40">
                    your turn, sign
                  </p>
                  <p className="font-display text-5xl font-bold tracking-tight md:text-6xl">
                    {signTitle(target.id)}
                  </p>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
                        fraction < 0.3 ? "bg-accent-peach" : "bg-accent-mint"
                      }`}
                      style={{ width: `${fraction * 100}%` }}
                    />
                  </div>
                  <p className="font-mono text-sm text-white/50">
                    {(game.remainingMs / 1000).toFixed(1)}s
                    {tracker.frame.result &&
                      ` · ${Math.round(tracker.frame.result.accuracy * 100)}%`}
                  </p>
                </div>
              )}

              {game.phase === "cleared" && (
                <div className="flex flex-col items-center gap-2">
                  <p className="font-display text-6xl font-bold text-accent-mint">
                    +{game.lastGain}
                  </p>
                  <p className="text-white/60">nailed it, next round…</p>
                </div>
              )}

              {game.phase === "missed" && target && (
                <div className="flex flex-col items-center gap-3">
                  <p className="font-display text-4xl font-bold text-accent-peach">
                    time&apos;s up
                  </p>
                  <p className="max-w-md text-center text-white/60">{signHint(target.id)}</p>
                </div>
              )}

              {game.phase === "over" && (
                <div className="flex flex-col items-center gap-4">
                  <p className="text-xs font-semibold text-white/40">
                    game over
                  </p>
                  <p className="font-display text-7xl font-bold">{game.score}</p>
                  <p className="text-sm text-white/50">
                    {game.score > 0 && game.score === game.best
                      ? "new best score"
                      : `best · ${game.best}`}
                  </p>
                  <Button size="lg" onClick={game.start}>
                    play again
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
