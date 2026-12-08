"use client";

import { useEffect, useState } from "react";
import { SIGN_LANGUAGES, useSignLanguage, type SignLanguage } from "@/lib/sign-language";

/**
 * asl / lsf switch: a recessed track with a raised key that slides across.
 * the key tips as it travels and lands with a little squash.
 */
export function LanguageSlider({ compact = false }: { compact?: boolean }) {
  const lang = useSignLanguage((s) => s.lang);
  const setLang = useSignLanguage((s) => s.setLang);
  const [moving, setMoving] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const shown: SignLanguage = mounted ? lang : "asl";
  const lsf = shown === "lsf";

  const flip = () => {
    setMoving(true);
    setLang(lsf ? "asl" : "lsf");
    window.setTimeout(() => setMoving(false), 420);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={lsf}
      onClick={flip}
      className={`hf-lang ${compact ? "hf-lang-compact" : ""} ${moving ? "hf-lang-moving" : ""}`}
      data-on={lsf ? "lsf" : "asl"}
      title={`signing in ${SIGN_LANGUAGES[shown].name}. tap to switch to ${SIGN_LANGUAGES[lsf ? "asl" : "lsf"].name}${lsf ? "" : " (beta)"}.`}
      aria-label={`sign language: ${SIGN_LANGUAGES[shown].name}. switch to ${SIGN_LANGUAGES[lsf ? "asl" : "lsf"].short}`}
    >
      <span className="hf-lang-track" aria-hidden>
        <span className={`hf-lang-opt ${!lsf ? "is-on" : ""}`}>
          ASL{!compact && <small>english</small>}
        </span>
        <span className={`hf-lang-opt ${lsf ? "is-on" : ""}`}>
          LSF{!compact && <small>français</small>}
        </span>
        <span className="hf-lang-knob">
          <span className="hf-lang-face">
            {shown.toUpperCase()}
            {!compact && <small>{SIGN_LANGUAGES[shown].spoken}</small>}
          </span>
        </span>
      </span>
    </button>
  );
}
