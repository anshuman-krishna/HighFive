"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraState = "idle" | "requesting" | "live" | "denied" | "unsupported" | "disconnected";

function describe(err: unknown): string {
  if (err instanceof DOMException) {
    if (err.name === "NotAllowedError" || err.name === "SecurityError") {
      return "camera access was blocked. allow it from the icon in your address bar, then try again.";
    }
    if (err.name === "NotFoundError" || err.name === "OverconstrainedError") {
      return "we couldn't find a camera. plug one in, or try another device.";
    }
    if (err.name === "NotReadableError") {
      return "another app is using the camera. close it and try again.";
    }
  }
  return "the camera didn't start. give it another go.";
}

/** one webcam stream per page, stopped when the page unmounts */
export function useCamera({ onLive }: { onLive?: () => void } = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onLiveRef = useRef(onLive);
  const [state, setState] = useState<CameraState>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onLiveRef.current = onLive;
  }, [onLive]);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setState((s) => (s === "live" || s === "requesting" ? "idle" : s));
  }, []);

  const start = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setState("unsupported");
      setError("this browser can't open a camera. try a recent chrome, edge, firefox or safari.");
      return;
    }
    setState("requesting");
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      stream.getTracks().forEach((track) => {
        track.addEventListener(
          "ended",
          () => {
            if (streamRef.current !== stream) return;
            streamRef.current = null;
            setState("disconnected");
            setError("the camera dropped out. plug it back in and tap start again.");
          },
          { once: true },
        );
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState("live");
      onLiveRef.current?.();
    } catch (err) {
      setState("denied");
      setError(describe(err));
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (video) video.srcObject = null;
    };
  }, []);

  return { videoRef, state, error, start, stop, live: state === "live" };
}
