"use client";

import { currentLanguage } from "@/lib/sign-language";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/Button";
import { selectCurrentProfile, useAppStore } from "@/lib/store";
import { AVATAR_BG, initialOf } from "@/modules/profile/avatar";
import { BackupControls } from "@/modules/profile/BackupControls";
import { CreateProfileModal } from "@/modules/profile/CreateProfileModal";
import {
  fetchProfiles,
  fetchProgress,
  type Profile,
  type ProgressSummary,
} from "@/services/api";
import { PageHero } from "@/components/PageHero";

export default function FamilyPage() {
  const storeProfiles = useAppStore((s) => s.profiles);
  const current = useAppStore(selectCurrentProfile);
  const switchProfile = useAppStore((s) => s.switchProfile);
  const setProfiles = useAppStore((s) => s.setProfiles);
  const [createOpen, setCreateOpen] = useState(false);

  const profilesQuery = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const list = await fetchProfiles();
      if (list.length > 0) setProfiles(list);
      return list;
    },
    initialData: storeProfiles,
  });

  const profiles = profilesQuery.data ?? storeProfiles;
  const showSkeleton =
    profiles.length === 0 && profilesQuery.isFetching && !profilesQuery.isError;

  const summaries = useQueries({
    queries: profiles.map((p) => ({
      queryKey: ["progress", p.id],
      queryFn: () => fetchProgress(p.id),
      staleTime: 10_000,
    })),
  });

  return (
    <div className="container-page flex flex-col gap-8 py-12">
      <PageHero icon="family" tint="mint" kicker="family" title="everyone learning under one roof" mark="one roof">
        each profile keeps its own streak, xp and badges. tap a card to hop in and the whole site switches to that learner.
      </PageHero>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackupControls />
        <Button onClick={() => setCreateOpen(true)} size="sm">
          + add profile
        </Button>
      </div>

      {showSkeleton ? (
        <ProfileGridSkeleton />
      ) : profiles.length === 0 ? (
        <EmptyProfiles onAdd={() => setCreateOpen(true)} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile, idx) => {
            const summary = summaries[idx]?.data?.summary ?? null;
            return (
              <ProfileCard
                key={profile.id}
                profile={profile}
                summary={summary}
                isActive={profile.id === current?.id}
                onJumpIn={() => switchProfile(profile.id)}
              />
            );
          })}
        </div>
      )}

      <CreateProfileModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

function ProfileCard({
  profile,
  summary,
  isActive,
  onJumpIn,
}: {
  profile: Profile;
  summary: ProgressSummary | null;
  isActive: boolean;
  onJumpIn: () => void;
}) {
  const streak = summary?.current_streak ?? 0;
  const xp = summary?.total_xp ?? 0;
  const level = summary?.level ?? 0;
  const lastActive = summary?.last_active_date ?? null;

  return (
    <article
      className={`flex flex-col gap-4 rounded-2xl border bg-white p-6 shadow-soft transition ${
        isActive ? "border-brand-500/60 ring-2 ring-brand-500/30" : "border-ink/5"
      }`}
    >
      <header className="flex items-center gap-3">
        <div
          className={`grid h-12 w-12 place-items-center rounded-full font-semibold shadow-soft ${
            AVATAR_BG[profile.avatar]
          }`}
        >
          {initialOf(profile.display_name)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate font-display text-lg font-semibold">
            {profile.display_name}
          </p>
          <p className="text-xs font-semibold text-ink-faint">
            {profile.role} · {profile.age_group}
          </p>
        </div>
        {isActive && (
          <span className="pill shrink-0 bg-brand-100 text-brand-700">active</span>
        )}
      </header>

      <dl className="grid grid-cols-3 gap-3 text-left">
        <Stat label="streak" icon="🔥" value={`${streak}d`} tone={streak > 0 ? "flame" : "plain"} />
        <Stat label="xp" icon="⚡" value={xp.toString()} tone="sun" />
        <Stat label="level" icon="🏅" value={level.toString()} tone="lilac" />
      </dl>

      <p className="text-xs text-ink-faint">
        last active · {lastActive ? formatRelative(lastActive) : "not yet"}
      </p>

      <div className="mt-auto">
        <Button
          variant={isActive ? "ghost" : "primary"}
          size="sm"
          onClick={onJumpIn}
          disabled={isActive}
        >
          {isActive ? "currently active" : "jump in"}
        </Button>
      </div>
    </article>
  );
}

const STAT_TONES = {
  flame: "from-[#fff0e3] to-[#ffd2b0] shadow-[inset_0_-3px_0_rgba(217,105,47,0.18)]",
  sun: "from-[#fffaea] to-[#ffecb0] shadow-[inset_0_-3px_0_rgba(201,134,18,0.16)]",
  lilac: "from-[#f6f3ff] to-[#e2dbff] shadow-[inset_0_-3px_0_rgba(108,85,224,0.16)]",
  plain: "from-surface-muted to-surface-muted",
} as const;

function Stat({ label, value, icon, tone }: { label: string; value: string; icon: string; tone: keyof typeof STAT_TONES }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-b px-3 py-2 ${STAT_TONES[tone]}`}>
      <dt className="flex items-center gap-1 text-[11px] font-semibold text-ink-soft">
        <span aria-hidden>{icon}</span>
        {label}
      </dt>
      <dd className="font-display text-xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function ProfileGridSkeleton() {
  return (
    <div className="grid animate-pulse gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-4 hf-panel p-6"
        >
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-surface-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 rounded bg-surface-muted" />
              <div className="h-3 w-1/2 rounded bg-surface-muted" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-12 rounded-2xl bg-surface-muted" />
            ))}
          </div>
          <div className="h-3 w-1/3 rounded bg-surface-muted" />
          <div className="mt-auto h-9 w-24 rounded-xl bg-surface-muted" />
        </div>
      ))}
    </div>
  );
}

function EmptyProfiles({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-3xl border border-dashed border-ink/10 bg-white p-8">
      <p className="font-display text-xl">no profiles yet.</p>
      <p className="max-w-xl text-sm text-ink-soft">
        add a profile for each learner, they each get their own streak, xp,
        and badges. you can switch between them any time from the navbar.
      </p>
      <Button onClick={onAdd} size="sm">
        + add the first profile
      </Button>
    </div>
  );
}

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;
  const diff = Date.now() - then;
  const day = 24 * 60 * 60 * 1000;
  if (diff < day) return "today";
  const days = Math.floor(diff / day);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(iso).toLocaleDateString(currentLanguage() === "lsf" ? "fr-FR" : undefined);
}
