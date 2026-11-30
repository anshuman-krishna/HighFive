"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field, describedBy } from "@/components/form/Field";
import { Checkbox, PasswordInput, TextInput } from "@/components/form/inputs";
import { AuthError, login, type AuthSession } from "@/services/auth";
import { EMAIL_RE, completeSignIn } from "./session";

export const DEMO = { email: "demo@highfive.app", password: "practise-daily" };

type Props = {
  onDone: (session: AuthSession) => void;
  onSwitch: () => void;
  prefill?: { email: string; password: string } | null;
};

export function SignInForm({ onDone, onSwitch, prefill }: Props) {
  const [email, setEmail] = useState(prefill?.email ?? "");
  const [password, setPassword] = useState(prefill?.password ?? "");
  const [remember, setRemember] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<AuthError | null>(null);

  const emailError = !submitted
    ? null
    : !email.trim()
      ? "we need your email."
      : !EMAIL_RE.test(email.trim())
        ? "that doesn't look like an email."
        : serverError?.field === "email"
          ? serverError.message
          : null;
  const passwordError = !submitted
    ? null
    : !password
      ? "and your password."
      : serverError?.field === "password"
        ? serverError.message
        : null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (!email.trim() || !EMAIL_RE.test(email.trim()) || !password || busy) return;
    setBusy(true);
    try {
      const session = await login(email.trim(), password, remember);
      completeSignIn(session);
      onDone(session);
    } catch (err) {
      setServerError(err instanceof AuthError ? err : new AuthError("couldn't sign you in."));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field id="signin-email" label="email" error={emailError}>
        <TextInput
          id="signin-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setServerError(null);
          }}
          invalid={!!emailError}
          aria-describedby={describedBy("signin-email", emailError)}
          placeholder="you@example.com"
          autoFocus
        />
      </Field>

      <Field
        id="signin-password"
        label="password"
        error={passwordError}
        aside={
          <button
            type="button"
            className="underline-offset-2 hover:text-ink hover:underline"
            onClick={() =>
              setServerError(
                new AuthError("no email reset yet. ask whoever set up your family account, or make a new one.", "password"),
              )
            }
          >
            forgot it?
          </button>
        }
      >
        <PasswordInput
          id="signin-password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setServerError(null);
          }}
          invalid={!!passwordError}
          aria-describedby={describedBy("signin-password", passwordError)}
        />
      </Field>

      <Checkbox id="signin-remember" checked={remember} onChange={setRemember}>
        keep me signed in on this device for 30 days
      </Checkbox>

      {serverError?.field === "form" && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {serverError.message}
        </p>
      )}

      <Button type="submit" size="lg" disabled={busy} className="mt-1 w-full">
        {busy ? "signing in…" : "sign in"}
      </Button>

      <p className="text-center text-sm text-ink-soft">
        new here?{" "}
        <button type="button" onClick={onSwitch} className="font-medium text-ink underline underline-offset-4 hover:text-brand-600">
          make an account
        </button>
      </p>
    </form>
  );
}
