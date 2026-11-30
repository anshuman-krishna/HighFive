"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { selectSession, useAuthStore } from "@/lib/auth-store";
import { selectCurrentProfile, useAppStore } from "@/lib/store";
import { RequireAuth } from "@/modules/auth/RequireAuth";
import { PlanForm } from "@/modules/goals/PlanForm";
import { useGoals } from "@/modules/goals/useGoals";

export default function GoalsPage() {
  return (
    <RequireAuth>
      <Suspense>
        <GoalsInner />
      </Suspense>
    </RequireAuth>
  );
}

function GoalsInner() {
  const router = useRouter();
  const params = useSearchParams();
  const session = useAuthStore(selectSession);
  const profile = useAppStore(selectCurrentProfile);
  const summary = useAppStore((s) => s.summary);
  const { plan, isLoading } = useGoals(profile?.id ?? null);

  const welcome = params.get("welcome") === "1";
  const isOwn = profile?.id === session?.account.profile_id;
  const owner = isOwn ? "you" : profile?.display_name ?? "this learner";
  const currentAccuracy =
    summary && summary.total_attempts > 0 ? Math.round(summary.avg_accuracy * 100) : null;

  if (!profile) {
    return (
      <div className="container-page py-16">
        <p className="text-ink-soft">
          pick a profile from the top right first, then come back here.
        </p>
      </div>
    );
  }

  return (
    <div className="container-page flex flex-col gap-10 py-10 md:py-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <p className="font-mono text-xs tracking-wide text-ink-faint">
          {welcome ? `account ready · hi ${session?.account.display_name.toLowerCase()}` : plan ? "edit plan" : "learning plan"}
        </p>
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
          {plan ? "tune the plan." : isOwn ? "what are you working towards?" : `a plan for ${profile.display_name}`}
        </h1>
        <p className="text-ink-soft">
          {plan
            ? "change whatever isn't working. progress so far stays put."
            : "four short steps. this sets the targets you'll see next to your profile every day."}
          {!isOwn && (
            <>
              {" "}
              you&apos;re setting this for <strong className="font-medium text-ink">{profile.display_name}</strong>,
              switch profiles from the top right to plan for someone else.
            </>
          )}
        </p>
        {welcome && (
          <Link href="/learn" className="w-fit text-sm text-ink-faint underline underline-offset-4 hover:text-ink">
            skip for now, i just want to practise
          </Link>
        )}
      </header>

      {isLoading ? (
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="flex flex-col gap-4">
            <div className="h-4 w-full animate-pulse rounded bg-surface-muted" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-surface-muted" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-surface-muted" />
          </div>
          <div className="h-80 animate-pulse rounded-[22px] bg-surface-muted" />
        </div>
      ) : (
        <PlanForm
          key={profile.id}
          profileId={profile.id}
          ownerName={owner}
          existing={plan}
          currentAccuracy={currentAccuracy}
          onSaved={(synced) => router.push(`/progress?saved=${synced ? "1" : "local"}`)}
        />
      )}
    </div>
  );
}
