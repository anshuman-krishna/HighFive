"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/Button";
import { Field, describedBy } from "@/components/form/Field";
import { ChoiceCards, Segmented } from "@/components/form/choices";
import { Checkbox, PasswordInput, TextInput } from "@/components/form/inputs";
import { allowWrite, READ_ONLY, useSiteNotice } from "@/lib/site-status";
import { AVATAR_BG, AVATAR_KEYS, initialOf } from "@/modules/profile/avatar";
import type { ProfileAgeGroup, ProfileAvatarKey } from "@/services/api";
import { AuthError, register, type AccountRole, type AuthSession } from "@/services/auth";
import { passwordProblem, strengthOf } from "./password";
import { EMAIL_RE, completeSignIn } from "./session";

const ROLES: { value: AccountRole; label: string; detail: string }[] = [
  { value: "learner", label: "learner", detail: "i'm the one learning to sign." },
  { value: "parent", label: "parent", detail: "setting things up for my family." },
  { value: "educator", label: "educator", detail: "i teach a class or work with learners." },
];

const AGES: { value: ProfileAgeGroup; label: string }[] = [
  { value: "early", label: "4–7" },
  { value: "middle", label: "8–12" },
  { value: "teen", label: "13–17" },
  { value: "adult", label: "18+" },
];

type Draft = { name: string; role: AccountRole | null };

type Props = {
  onDone: (session: AuthSession) => void;
  onSwitch: () => void;
  onDraft: (draft: Draft) => void;
};

type Errors = Partial<Record<"role" | "name" | "email" | "password" | "confirm" | "organisation" | "terms", string>>;

export function SignUpForm({ onDone, onSwitch, onDraft }: Props) {
  const [role, setRole] = useState<AccountRole | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ageGroup, setAgeGroup] = useState<ProfileAgeGroup>("adult");
  const [organisation, setOrganisation] = useState("");
  const [avatar, setAvatar] = useState<ProfileAvatarKey>("mint");
  const [terms, setTerms] = useState(false);

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<AuthError | null>(null);

  const all: Errors = {
    role: role ? undefined : "pick the one that fits best.",
    name: !name.trim() ? "what should we call you?" : name.trim().length > 40 ? "keep it under 40 characters." : undefined,
    email: !email.trim()
      ? "we need an email to sign you in later."
      : !EMAIL_RE.test(email.trim())
        ? "that doesn't look like an email."
        : serverError?.field === "email"
          ? serverError.message
          : undefined,
    password: passwordProblem(password) ?? undefined,
    confirm: !confirm ? "type it once more." : confirm !== password ? "these don't match yet." : undefined,
    organisation: organisation.length > 80 ? "keep it under 80 characters." : undefined,
    terms: terms ? undefined : "you'll need to agree before we can make the account.",
  };
  const show = (k: keyof Errors) => (submitted || touched[k] ? all[k] ?? null : null);
  const blur = (k: keyof Errors) => () => setTouched((t) => ({ ...t, [k]: true }));

  const strength = strengthOf(password);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!allowWrite("create-account")) return;
    setSubmitted(true);
    const firstBad = (Object.keys(all) as (keyof Errors)[]).find((k) => all[k]);
    if (firstBad || !role || busy) {
      if (firstBad) document.getElementById(`signup-${firstBad}`)?.focus();
      return;
    }
    setServerError(null);
    setBusy(true);
    try {
      const session = await register({
        email: email.trim(),
        password,
        displayName: name.trim(),
        role,
        ageGroup: role === "learner" ? ageGroup : "adult",
        avatar,
        organisation: role === "educator" ? organisation.trim() : undefined,
        acceptedTerms: terms,
      });
      completeSignIn(session);
      onDone(session);
    } catch (err) {
      const authErr = err instanceof AuthError ? err : new AuthError("couldn't create the account.");
      setServerError(authErr);
      if (authErr.field === "email") document.getElementById("signup-email")?.focus();
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-7">
      {READ_ONLY && <PausedBanner />}
      <Field id="signup-role" label="who's this account for?" as="fieldset" error={show("role")}>
        <div id="signup-role" tabIndex={-1} className="outline-none">
          <ChoiceCards
            name="role"
            value={role}
            options={ROLES}
            onChange={(r) => {
              setRole(r);
              onDraft({ name, role: r });
            }}
          />
        </div>
      </Field>

      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <Field id="signup-name" label={role === "parent" ? "your name" : "what should we call you?"} error={show("name")}>
          <TextInput
            id="signup-name"
            autoComplete="given-name"
            value={name}
            maxLength={48}
            onChange={(e) => {
              setName(e.target.value);
              onDraft({ name: e.target.value, role });
            }}
            onBlur={blur("name")}
            invalid={!!show("name")}
            aria-describedby={describedBy("signup-name", show("name"))}
            placeholder="first name is fine"
          />
        </Field>
        <Field id="signup-avatar" label="colour" as="fieldset">
          <div className="flex h-11 items-center gap-1.5">
            {AVATAR_KEYS.map((key) => (
              <label key={key} className="cursor-pointer has-[:focus-visible]:rounded-full has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500">
                <input
                  type="radio"
                  name="avatar"
                  value={key}
                  checked={avatar === key}
                  onChange={() => setAvatar(key)}
                  className="sr-only"
                  aria-label={key}
                />
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition ${AVATAR_BG[key]} ${
                    avatar === key ? "ring-2 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100"
                  }`}
                >
                  {initialOf(name.trim() || "?")}
                </span>
              </label>
            ))}
          </div>
        </Field>
      </div>

      {role === "learner" && (
        <Field id="signup-age" label="age" as="fieldset" hint="we use this to pick routines and pacing that fit.">
          <Segmented name="age" value={ageGroup} options={AGES} onChange={setAgeGroup} />
        </Field>
      )}

      {role === "educator" && (
        <Field
          id="signup-organisation"
          label="where do you teach?"
          optional
          error={show("organisation")}
          hint="shows up on your educator view. a school, a clinic, a community group."
        >
          <TextInput
            id="signup-organisation"
            autoComplete="organization"
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            onBlur={blur("organisation")}
            invalid={!!show("organisation")}
            aria-describedby={describedBy("signup-organisation", show("organisation"), true)}
            placeholder="riverside primary"
          />
        </Field>
      )}

      {role === "parent" && (
        <p className="-mt-2 rounded-xl bg-surface-muted px-4 py-3 text-sm text-ink-soft">
          once you&apos;re in, add a profile for each kid from the family page. everyone gets their own streak and plan.
        </p>
      )}

      <div className="h-px bg-ink/10" />

      <Field id="signup-email" label="email" error={show("email")}>
        <TextInput
          id="signup-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (serverError?.field === "email") setServerError(null);
          }}
          onBlur={blur("email")}
          invalid={!!show("email")}
          aria-describedby={describedBy("signup-email", show("email"))}
          placeholder="you@example.com"
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="signup-password" label="password" error={show("password")}>
          <PasswordInput
            id="signup-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={blur("password")}
            invalid={!!show("password")}
            aria-describedby="signup-password-meter"
          />
          <div id="signup-password-meter" className="flex items-center gap-2" aria-live="polite">
            <div className="grid flex-1 grid-cols-4 gap-1">
              {[1, 2, 3, 4].map((n) => (
                <span
                  key={n}
                  className={`h-1 rounded-full transition-colors ${
                    password && strength.score >= n
                      ? strength.score <= 1
                        ? "bg-rose-400"
                        : strength.score === 2
                          ? "bg-accent-sun"
                          : "bg-accent-mint"
                      : "bg-surface-deep"
                  }`}
                />
              ))}
            </div>
            <span className="w-14 text-right text-[11px] text-ink-faint">{strength.label}</span>
          </div>
        </Field>
        <Field id="signup-confirm" label="same again" error={show("confirm")}>
          <PasswordInput
            id="signup-confirm"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={blur("confirm")}
            invalid={!!show("confirm")}
            aria-describedby={describedBy("signup-confirm", show("confirm"))}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        <Checkbox
          id="signup-terms"
          checked={terms}
          onChange={setTerms}
          invalid={!!show("terms")}
          describedBy={show("terms") ? "signup-terms-error" : undefined}
        >
          i&apos;m fine with HighFive keeping my practice history to show progress. camera video never leaves this device.
        </Checkbox>
        {show("terms") && (
          <p id="signup-terms-error" role="alert" className="pl-8 text-xs font-medium text-rose-600">
            {show("terms")}
          </p>
        )}
      </div>

      {serverError?.field === "form" && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {serverError.message}
        </p>
      )}

      <Button type="submit" size="lg" disabled={busy} className="w-full">
        {busy ? "setting things up…" : "create account"}
      </Button>

      <p className="text-center text-sm text-ink-soft">
        already have one?{" "}
        <button type="button" onClick={onSwitch} className="font-medium text-ink underline underline-offset-4 hover:text-brand-600">
          sign in
        </button>
      </p>
    </form>
  );
}

function PausedBanner() {
  const showPaused = useSiteNotice((s) => s.showPaused);
  return (
    <div className="hf-rebuild-gradient rounded-2xl p-[1.5px]">
      <div className="flex flex-col gap-2 rounded-[calc(1rem-1.5px)] bg-white/95 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-ink-soft">
          <span className="font-semibold text-ink">sign-ups are paused</span> while we rebuild the
          database. the demo family account works, and learning is free without one.
        </p>
        <button
          type="button"
          onClick={() => showPaused("create-account")}
          className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-white hover:bg-ink/85"
        >
          what does that mean?
        </button>
      </div>
    </div>
  );
}
