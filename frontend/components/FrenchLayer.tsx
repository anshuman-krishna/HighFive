"use client";

import { useEffect } from "react";
import { useSignLanguage } from "@/lib/sign-language";

/**
 * with lsf on, the whole site reads in french. the dictionary is only
 * downloaded the first time someone switches over.
 */
export function FrenchLayer() {
  const lang = useSignLanguage((s) => s.lang);

  useEffect(() => {
    document.documentElement.lang = lang === "lsf" ? "fr" : "en";
    if (lang !== "lsf") return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void import("@/lib/i18n/dom").then(({ startFrench }) => {
      if (!cancelled) stop = startFrench(document.body);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [lang]);

  return null;
}
