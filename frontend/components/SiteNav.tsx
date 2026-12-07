"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const NAV_ITEMS = [
  { href: "/learn", label: "lessons", tour: "nav-learn" },
  { href: "/alphabet", label: "alphabet", tour: "nav-alphabet" },
  { href: "/mirror", label: "practice", tour: "nav-mirror" },
  { href: "/live", label: "live", tour: "nav-live" },
  { href: "/study", label: "study", tour: "nav-study" },
  { href: "/play", label: "play", tour: "nav-play" },
  { href: "/family", label: "family", tour: "nav-family" },
  { href: "/educator", label: "educators", tour: "nav-educator" },
] as const;

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="main" className="hidden items-center gap-0.5 text-sm lg:flex">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-tour={item.tour}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-full px-3 py-1.5 transition ${
              active
                ? "bg-white font-medium text-ink shadow-soft ring-1 ring-ink/5"
                : "text-ink-soft hover:bg-white/80 hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "close menu" : "open menu"}
        className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/80 shadow-soft"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
          {open ? (
            <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          ) : (
            <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          )}
        </svg>
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="main"
          className="hf-pop absolute inset-x-4 top-[calc(100%+8px)] z-40 grid grid-cols-2 gap-1.5 rounded-3xl border border-ink/10 bg-white/95 p-3 shadow-lifted backdrop-blur"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                data-tour={item.tour}
                aria-current={active ? "page" : undefined}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  active ? "bg-brand-50 text-brand-700" : "text-ink hover:bg-surface-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/login" className="col-span-2 rounded-2xl bg-ink px-4 py-3 text-center text-sm font-medium text-white">
            sign in
          </Link>
        </nav>
      )}
    </div>
  );
}
