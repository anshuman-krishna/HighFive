"use client";

import { useEffect, useState } from "react";
import { useSignLanguage } from "@/lib/sign-language";

const KEY = "highfive:lsf-notice";

/** an honest note while the french sign set is still being checked */
export function LsfNotice() {
  const lang = useSignLanguage((s) => s.lang);
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    setHidden(sessionStorage.getItem(KEY) === "off");
  }, []);
  if (lang !== "lsf" || hidden) return null;
  return (
    <div className="container-page -mb-2 mt-3 print:hidden">
      <p className="hf-pop flex items-start gap-3 rounded-2xl bg-gradient-to-r from-[#e9f2ff] via-[#fff] to-[#ffe9ee] px-4 py-2.5 text-sm text-ink-soft shadow-soft ring-1 ring-[#c9d8ff]">
        <span className="rounded-full bg-[#2b4fd6] px-2 py-0.5 text-[10px] font-black tracking-wide text-white">LSF bêta</span>
        <span className="flex-1">
          la langue des signes française is new here. hand shapes, numbers and hints are still being checked with Deaf LSF signers,
          so a few may differ from how signing is done near you.
        </span>
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem(KEY, "off");
            setHidden(true);
          }}
          className="text-ink-faint hover:text-ink"
          aria-label="hide this note"
        >
          ✕
        </button>
      </p>
    </div>
  );
}
