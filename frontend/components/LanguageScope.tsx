"use client";

import { Fragment, useEffect, type ReactNode } from "react";
import { useSignLanguage } from "@/lib/sign-language";

/**
 * reads the saved sign language once the page is interactive, and rebuilds
 * the page whenever it changes, so every sign name, hint and hand shape
 * switches over together.
 */
export function LanguageScope({ children }: { children: ReactNode }) {
  const lang = useSignLanguage((s) => s.lang);

  useEffect(() => {
    void useSignLanguage.persist.rehydrate();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.signLang = lang;
  }, [lang]);

  return <Fragment key={lang}>{children}</Fragment>;
}
