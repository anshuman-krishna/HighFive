"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { selectSession, useAuthStore, useHydrated } from "@/lib/auth-store";

export function RequireAuth({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const session = useAuthStore(selectSession);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !session) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [hydrated, session, router, pathname]);

  if (!hydrated || !session) {
    return (
      <div className="container-page py-16">
        <div className="h-6 w-40 animate-pulse rounded bg-surface-muted" />
        <div className="mt-4 h-10 w-2/3 animate-pulse rounded bg-surface-muted" />
      </div>
    );
  }
  return <>{children}</>;
}
