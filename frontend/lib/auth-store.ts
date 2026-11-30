"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuthSession } from "@/services/auth";

type AuthState = {
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    { name: "highfive-auth", storage: createJSONStorage(() => localStorage) },
  ),
);

export function selectSession(state: AuthState): AuthSession | null {
  const s = state.session;
  if (!s) return null;
  return new Date(s.expires_at).getTime() > Date.now() ? s : null;
}

// persisted stores only exist on the client, so gate anything that reads them until mount
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
