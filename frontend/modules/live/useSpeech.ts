"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GestureId } from "@/modules/mirror/gestures";

const SPEECH_RATE = 0.95;
const PREF_KEY = "highfive:voice:v1";

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

function readPref(): boolean {
  try {
    return window.localStorage.getItem(PREF_KEY) === "on";
  } catch {
    return false;
  }
}

function writePref(on: boolean): void {
  try {
    window.localStorage.setItem(PREF_KEY, on ? "on" : "off");
  } catch {
  }
}

function wordFor(gestureId: GestureId): string {
  return gestureId.replace(/_/g, " ");
}

export function useSpeech(phrase: readonly GestureId[]) {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const prevLengthRef = useRef(phrase.length);

  useEffect(() => {
    const ok = synth() !== null;
    setSupported(ok);
    if (ok && readPref()) setEnabled(true);
  }, []);

  const speak = useCallback((text: string) => {
    const s = synth();
    if (!s || !text) return;
    s.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = SPEECH_RATE;
    s.speak(utterance);
  }, []);

  useEffect(() => {
    const grew = phrase.length > prevLengthRef.current;
    prevLengthRef.current = phrase.length;
    if (!enabled || !grew) return;
    speak(wordFor(phrase[phrase.length - 1]));
  }, [phrase, enabled, speak]);

  const speakPhrase = useCallback(() => {
    speak(phrase.map(wordFor).join(", "));
  }, [phrase, speak]);

  const toggle = useCallback(() => {
    setEnabled((on) => {
      if (on) synth()?.cancel();
      writePref(!on);
      return !on;
    });
  }, []);

  useEffect(() => () => synth()?.cancel(), []);

  return { supported, enabled, toggle, speakPhrase };
}
