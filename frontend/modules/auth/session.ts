"use client";

import { useAuthStore } from "@/lib/auth-store";
import { useAppStore } from "@/lib/store";
import { logout, type AuthSession } from "@/services/auth";

export function completeSignIn(session: AuthSession) {
  useAuthStore.getState().setSession(session);
  const app = useAppStore.getState();
  app.upsertProfile(session.profile);
  app.switchProfile(session.profile.id);
}

export async function signOut() {
  const { session, clearSession } = useAuthStore.getState();
  clearSession();
  await logout(session);
}

export function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/login")) return null;
  return raw;
}

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// the household that ships with the app, open to anyone looking around
export const DEMO = { email: "demo@highfive.app", password: "practise-daily" };
