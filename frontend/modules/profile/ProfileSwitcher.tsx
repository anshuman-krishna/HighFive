"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { selectSession, useAuthStore, useHydrated } from "@/lib/auth-store";
import { selectCurrentProfile, useAppStore } from "@/lib/store";
import { signOut } from "@/modules/auth/session";
import type { Profile } from "@/services/api";
import { AVATAR_BG, initialOf } from "./avatar";
import { CreateProfileModal } from "./CreateProfileModal";

export function ProfileSwitcher() {
  const profiles = useAppStore((s) => s.profiles);
  const current = useAppStore(selectCurrentProfile);
  const switchProfile = useAppStore((s) => s.switchProfile);
  const hydrated = useHydrated();
  const session = useAuthStore(selectSession);
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!anchorRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const handleSelect = (profile: Profile) => {
    switchProfile(profile.id);
    setOpen(false);
  };

  const account = hydrated ? session?.account ?? null : null;

  return (
    <>
      {hydrated && !session && (
        <Link
          href="/login"
          className="hidden whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft transition hover:bg-white hover:text-ink hover:shadow-soft md:inline-flex"
        >
          sign in
        </Link>
      )}
      <div ref={anchorRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex items-center gap-2 rounded-full border border-ink/5 bg-surface px-2 py-1.5 pr-3 transition hover:border-ink/10"
        >
          <AvatarDot profile={current} size="sm" />
          <span className="hidden text-sm font-medium text-ink md:inline">
            {current?.display_name ?? "pick profile"}
          </span>
          <span aria-hidden className="text-xs text-ink-faint">▾</span>
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 top-[calc(100%+6px)] z-40 w-72 overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-soft"
          >
            {account && (
              <div className="border-b border-ink/5 px-4 py-3">
                <p className="text-[11px] text-ink-faint">signed in as</p>
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <span className="truncate">{account.display_name}</span>
                  <span className="pill shrink-0">{account.role}</span>
                </p>
                <p className="truncate text-xs text-ink-faint">
                  {account.email}
                  {session?.local && " · this device only"}
                </p>
              </div>
            )}
            <ul className="max-h-80 overflow-auto py-1">
              {profiles.map((p) => {
                const active = p.id === current?.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect(p)}
                      className={`flex w-full items-center gap-3 px-3 py-2 text-left transition ${
                        active ? "bg-brand-100/60" : "hover:bg-surface-muted"
                      }`}
                    >
                      <AvatarDot profile={p} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {p.display_name}
                        </p>
                        <p className="truncate text-xs text-ink-faint">
                          {p.role} · {p.age_group}
                        </p>
                      </div>
                      {active && (
                        <span className="text-[10px] uppercase tracking-wide text-brand-700">
                          active
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-ink/5 p-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setCreateOpen(true);
                }}
                className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-brand-700 transition hover:bg-brand-100/60"
              >
                + new profile
              </button>
            </div>
            <div className="border-t border-ink/5 p-2 text-sm">
              {account ? (
                <>
                  <MenuLink href="/progress" onPick={() => setOpen(false)}>
                    progress
                  </MenuLink>
                  <MenuLink href="/goals" onPick={() => setOpen(false)}>
                    learning plan
                  </MenuLink>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={async () => {
                      setOpen(false);
                      await signOut();
                      router.push("/");
                    }}
                    className="w-full rounded-xl px-3 py-2 text-left text-ink-soft transition hover:bg-surface-muted hover:text-ink"
                  >
                    sign out
                  </button>
                </>
              ) : (
                <MenuLink href="/login" onPick={() => setOpen(false)}>
                  sign in or make an account
                </MenuLink>
              )}
            </div>
          </div>
        )}
      </div>

      <CreateProfileModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}

function MenuLink({
  href,
  onPick,
  children,
}: {
  href: string;
  onPick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onPick}
      className="block rounded-xl px-3 py-2 text-ink transition hover:bg-surface-muted"
    >
      {children}
    </Link>
  );
}

function AvatarDot({
  profile,
  size = "md",
}: {
  profile: Profile | null;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-8 w-8 text-sm" : "h-10 w-10 text-base";
  const cls = profile ? AVATAR_BG[profile.avatar] : "bg-surface-muted text-ink-faint";
  return (
    <div className={`grid ${dim} place-items-center rounded-full font-semibold shadow-soft ${cls}`}>
      {initialOf(profile?.display_name)}
    </div>
  );
}
