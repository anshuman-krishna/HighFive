"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { NightStage } from "@/components/depth/NightStage";
import { Segmented } from "@/components/form/choices";
import { selectSession, useAuthStore, useHydrated } from "@/lib/auth-store";
import { useSignLanguage } from "@/lib/sign-language";
import { READ_ONLY, useSiteNotice } from "@/lib/site-status";
import { Fingerspell } from "@/modules/auth/Fingerspell";
import { DEMO, SignInForm } from "@/modules/auth/SignInForm";
import { SignUpForm } from "@/modules/auth/SignUpForm";
import { safeNext } from "@/modules/auth/session";
import type { AccountRole, AuthSession } from "@/services/auth";

type Mode = "signin" | "signup";

const ROLE_LINE: Record<AccountRole, string> = {
  learner: "your own plan, your own pace. we'll ask about goals next.",
  parent: "you set the pace for the house. each kid gets their own plan later.",
  educator: "set your own practice goals first, then build routines for your group.",
};

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const hydrated = useHydrated();
  const session = useAuthStore(selectSession);
  const next = safeNext(params.get("next"));
  const french = useSignLanguage((s) => s.lang) === "lsf";

  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [draft, setDraft] = useState<{ name: string; role: AccountRole | null }>({ name: "", role: null });
  const [prefill, setPrefill] = useState<{ email: string; password: string } | null>(null);
  const [justSignedIn, setJustSignedIn] = useState(false);

  useEffect(() => {
    if (hydrated && session && !justSignedIn) router.replace(next ?? "/progress");
  }, [hydrated, session, justSignedIn, next, router]);

  // the first time someone heads for sign-up, explain the pause up front
  const explainedRef = useRef(false);
  useEffect(() => {
    if (mode !== "signup" || !READ_ONLY || explainedRef.current) return;
    explainedRef.current = true;
    const t = window.setTimeout(() => useSiteNotice.getState().showPaused("create-account"), 350);
    return () => window.clearTimeout(t);
  }, [mode]);

  function switchTo(m: Mode) {
    setMode(m);
    const qs = new URLSearchParams(params.toString());
    if (m === "signup") qs.set("mode", "signup");
    else qs.delete("mode");
    router.replace(`/login${qs.size ? `?${qs}` : ""}`, { scroll: false });
  }

  function done(target: string) {
    return (_: AuthSession) => {
      setJustSignedIn(true);
      router.push(target);
    };
  }

  return (
    <div className="container-page py-10 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-14">
        <section className="mx-auto w-full max-w-xl lg:mx-0">
          <p className="text-xs font-semibold text-ink-faint">
            {mode === "signin" ? "welcome back" : "new account"}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">
            {mode === "signin" ? "pick up where you left off." : "let's get your hands moving."}
          </h1>
          <p className="mt-3 max-w-md text-ink-soft">
            {mode === "signin"
              ? "your streak, plan and practice minutes are waiting."
              : "an account keeps your goals and progress in one place. it takes about a minute."}
          </p>

          <div className="mt-8 max-w-xs">
            <Segmented
              name="mode"
              value={mode}
              onChange={switchTo}
              options={[
                { value: "signin", label: "sign in" },
                { value: "signup", label: "create account" },
              ]}
            />
          </div>

          <div className="mt-8">
            {mode === "signin" ? (
              <SignInForm
                key={prefill?.email ?? "blank"}
                prefill={prefill}
                onSwitch={() => switchTo("signup")}
                onDone={done(next ?? "/progress")}
              />
            ) : (
              <SignUpForm
                onSwitch={() => switchTo("signin")}
                onDraft={setDraft}
                onDone={done("/goals?welcome=1")}
              />
            )}
          </div>

          {mode === "signin" && (
            <p className="mt-6 rounded-xl bg-surface-muted px-4 py-3 text-xs text-ink-soft lg:hidden">
              just looking around?{" "}
              <button
                type="button"
                onClick={() => setPrefill({ ...DEMO })}
                className="font-medium text-ink underline underline-offset-2"
              >
                use the demo account
              </button>
            </p>
          )}
        </section>

        <aside className="relative isolate hidden overflow-hidden rounded-[28px] bg-[#15122b] p-8 text-white shadow-lifted lg:flex lg:flex-col lg:self-start lg:sticky lg:top-24">
          <NightStage pieces="none" className="-z-10" />
          <div className="relative flex flex-col gap-8">
            <p className="text-xs font-semibold text-white/50">
              {mode === "signin" ? "fingerspelled" : "your name, in your hands"}
            </p>

            <div className="min-h-[220px]">
              {mode === "signin" ? (
                <Fingerspell word={french ? "salut" : "hi"} placeholder={french ? "salut" : "hi"} />
              ) : (
                <Fingerspell word={draft.name} placeholder={french ? "toi" : "you"} />
              )}
            </div>

            <div className="border-t border-white/10 pt-6">
              {mode === "signin" ? (
                <>
                  <p className="text-lg leading-snug">
                    h, then i. that&apos;s the first thing most people learn to spell.
                  </p>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                    <p className="text-white/70">just poking around? there&apos;s a demo family account.</p>
                    <p className="mt-2 font-mono text-xs text-white/60">
                      {DEMO.email} · {DEMO.password}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPrefill({ ...DEMO })}
                      className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-accent-sun"
                    >
                      fill it in for me
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-lg leading-snug">
                    {draft.name.trim()
                      ? `that's ${draft.name.trim().toLowerCase()}. you'll be spelling it yourself by the end of week one.`
                      : "start typing your name and watch it get spelled out."}
                  </p>
                  {draft.role && <p className="mt-3 text-sm text-white/60">{ROLE_LINE[draft.role]}</p>}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      <p className="mt-12 text-center text-xs text-ink-faint lg:text-left">
        don&apos;t want an account? you can still{" "}
        <Link href="/learn" className="underline underline-offset-2 hover:text-ink">
          practise without one
        </Link>
        , progress just stays on this device.
      </p>
    </div>
  );
}
