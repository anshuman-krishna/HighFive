import type { CameraState } from "./useCamera";

type Props = {
  state: CameraState;
  error: string | null;
  idleHint?: string;
};

export function CameraMessage({ state, error, idleHint = "tap the button below to begin." }: Props) {
  if (state === "requesting") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/25 border-t-white" aria-hidden />
        <p className="font-display text-lg">asking your browser for the camera…</p>
      </div>
    );
  }
  if (state === "denied" || state === "unsupported" || state === "disconnected") {
    const title =
      state === "denied"
        ? "the camera didn't open"
        : state === "unsupported"
          ? "no camera support here"
          : "the camera dropped out";
    return (
      <div className="max-w-md px-8 text-center">
        <p className="font-display text-lg">{title}</p>
        {error && <p className="mt-2 text-sm text-white/70">{error}</p>}
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 px-6 text-center">
      <CameraGlyph />
      <p className="font-display text-lg">camera is off</p>
      <p className="text-sm text-white/70">{idleHint}</p>
      <p className="text-xs text-white/45">the video stays on this device. nothing is recorded or uploaded.</p>
    </div>
  );
}

function CameraGlyph() {
  return (
    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect x="2.5" y="6" width="14" height="12" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <path d="M16.5 10.5 21 8v8l-4.5-2.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="9.5" cy="12" r="2.4" fill="currentColor" opacity="0.7" />
      </svg>
    </span>
  );
}
