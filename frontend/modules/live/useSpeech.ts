"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSignLanguage } from "@/lib/sign-language";
import { signTitle, type SignId } from "@/modules/mirror/signs";
import { VOICE_LANG } from "./sentence";

const PREF_KEY = "highfive:voice:v1";
const RATE_KEY = "highfive:voice-rate:v1";

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // private browsing: the setting just won't stick
  }
}

/** the best installed voice for a language, preferring the local, natural-sounding ones */
function voiceFor(lang: string): SpeechSynthesisVoice | null {
  const voices = synth()?.getVoices() ?? [];
  const base = lang.slice(0, 2);
  const matching = voices.filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith(base));
  return (
    matching.find((v) => v.lang.replace("_", "-") === lang && v.localService && /natural|enhanced|premium|samantha|amélie|thomas/i.test(v.name)) ??
    matching.find((v) => v.lang.replace("_", "-") === lang) ??
    matching[0] ??
    null
  );
}

export function useSpeech(phrase: readonly SignId[]) {
  const lang = useSignLanguage((s) => s.lang);
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRateState] = useState(0.95);
  const [hasVoice, setHasVoice] = useState(true);
  const prevLengthRef = useRef(phrase.length);

  useEffect(() => {
    const s = synth();
    setSupported(s !== null);
    if (!s) return;
    if (read(PREF_KEY) === "on") setEnabled(true);
    const r = Number(read(RATE_KEY));
    if (r >= 0.5 && r <= 1.6) setRateState(r);
    const check = () => setHasVoice(s.getVoices().length === 0 || voiceFor(VOICE_LANG[lang]) !== null);
    check();
    s.addEventListener?.("voiceschanged", check);
    return () => s.removeEventListener?.("voiceschanged", check);
  }, [lang]);

  const speak = useCallback(
    (text: string) => {
      const s = synth();
      if (!s || !text) return;
      s.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = VOICE_LANG[lang];
      const v = voiceFor(u.lang);
      if (v) u.voice = v;
      u.rate = rate;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      s.speak(u);
    },
    [lang, rate],
  );

  // say each new word as it lands, if the visitor turned that on
  useEffect(() => {
    const grew = phrase.length > prevLengthRef.current;
    prevLengthRef.current = phrase.length;
    if (!enabled || !grew) return;
    speak(signTitle(phrase[phrase.length - 1]));
  }, [phrase, enabled, speak]);

  const toggle = useCallback(() => {
    setEnabled((on) => {
      if (on) synth()?.cancel();
      write(PREF_KEY, on ? "off" : "on");
      return !on;
    });
  }, []);

  const setRate = useCallback((r: number) => {
    setRateState(r);
    write(RATE_KEY, String(r));
  }, []);

  const stop = useCallback(() => {
    synth()?.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => () => synth()?.cancel(), []);

  return { supported, enabled, toggle, speak, speaking, stop, rate, setRate, hasVoice };
}
