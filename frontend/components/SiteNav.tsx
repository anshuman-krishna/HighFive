"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/icons";

type Tint = { ink: string; bg: string; jelly: [string, string] };

const T: Record<string, Tint> = {
  coral: { ink: "#c4421f", bg: "#fff1ea", jelly: ["#ffb08f", "#ff7049"] },
  mint: { ink: "#1f7a5c", bg: "#e8f8f1", jelly: ["#a8ecd2", "#4cc79c"] },
  lilac: { ink: "#5b45c9", bg: "#f1eeff", jelly: ["#d2c8ff", "#9a86ff"] },
  sun: { ink: "#9a6400", bg: "#fff7dc", jelly: ["#ffe490", "#ffc23d"] },
  peri: { ink: "#3d3f8f", bg: "#eceeff", jelly: ["#c3c8ff", "#7b83f0"] },
  rose: { ink: "#b0306a", bg: "#ffeef5", jelly: ["#ffc1da", "#f2689f"] },
};

export type NavItem = { href: string; label: string; tour: string; icon: IconName; tint: Tint; blurb?: string };

export const PRIMARY_NAV: NavItem[] = [
  { href: "/learn", label: "path", tour: "nav-learn", icon: "path", tint: T.coral },
  { href: "/mirror", label: "practice", tour: "nav-mirror", icon: "hand", tint: T.mint },
  { href: "/live", label: "live", tour: "nav-live", icon: "chat", tint: T.lilac },
  { href: "/play", label: "games", tour: "nav-play", icon: "game", tint: T.sun },
  { href: "/leagues", label: "leagues", tour: "nav-leagues", icon: "trophy", tint: T.peri },
];

export const MORE_NAV: NavItem[] = [
  { href: "/quests", label: "quests & challenges", tour: "nav-quests", icon: "target", tint: T.rose, blurb: "daily quests, weekly challenges, the chest" },
  { href: "/shop", label: "shop", tour: "nav-shop", icon: "bag", tint: T.sun, blurb: "spend your fives on freezes and looks" },
  { href: "/me", label: "my profile", tour: "nav-me", icon: "medal", tint: T.lilac, blurb: "badges, streak calendar, records" },
  { href: "/stickers", label: "sticker book", tour: "nav-stickers", icon: "sticker", tint: T.mint, blurb: "every sign you've landed" },
  { href: "/alphabet", label: "alphabet", tour: "nav-alphabet", icon: "abc", tint: T.coral, blurb: "fingerspell all 26 letters" },
  { href: "/study", label: "study", tour: "nav-study", icon: "cards", tint: T.peri, blurb: "flashcards and quizzes, no camera" },
  { href: "/family", label: "family", tour: "nav-family", icon: "family", tint: T.rose, blurb: "profiles and the family board" },
  { href: "/educator", label: "educators", tour: "nav-educator", icon: "school", tint: T.mint, blurb: "coaching view for a classroom" },
  { href: "/progress", label: "goals & progress", tour: "nav-progress", icon: "chart", tint: T.sun, blurb: "plans and how they're going" },
  { href: "/create-routine", label: "make a lesson", tour: "nav-create", icon: "pencil", tint: T.lilac, blurb: "build your own lesson" },
  { href: "/flashcards", label: "printable cards", tour: "nav-print", icon: "print", tint: T.peri, blurb: "cards for the fridge" },
];

/** kept for anything that still wants the flat list */
export const NAV_ITEMS = [...PRIMARY_NAV, ...MORE_NAV];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function tintVars(t: Tint): CSSProperties {
  return { "--ni-ink": t.ink, "--ni-bg": t.bg, "--ni-j0": t.jelly[0], "--ni-j1": t.jelly[1] } as CSSProperties;
}

export function DesktopNav() {
  const pathname = usePathname();
  const moreActive = MORE_NAV.some((i) => isActive(pathname, i.href));
  return (
    <nav aria-label="main" className="hidden items-center gap-1 lg:flex">
      {PRIMARY_NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            data-tour={item.tour}
            aria-current={active ? "page" : undefined}
            className="hf-navi"
            style={tintVars(item.tint)}
            title={item.label}
          >
            <span className="hf-navi-icon">
              <Icon name={item.icon} size={17} />
            </span>
            <span className="hf-navi-label">{item.label}</span>
          </Link>
        );
      })}
      <MoreMenu active={moreActive} />
    </nav>
  );
}

function MoreMenu({ active }: { active: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // the menu hangs from the whole dock, centred, rather than from this button
  return (
    <div ref={ref}>
      <button
        type="button"
        className="hf-navi"
        aria-expanded={open}
        aria-haspopup="true"
        aria-current={active ? "page" : undefined}
        data-tour="nav-more"
        onClick={() => setOpen((o) => !o)}
        style={tintVars(T.rose)}
      >
        <span className="hf-navi-icon">
          <Icon name="grid" size={17} />
        </span>
        <span className="hf-navi-label">more</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition ${open ? "rotate-180" : ""}`}>
          <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div className="hf-mega hf-mega-center hf-pop" role="menu">
          <p className="hf-mega-title">everything else</p>
          <div className="grid grid-cols-2 gap-1.5">
            {MORE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                data-tour={item.tour}
                className="hf-mega-tile"
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                style={tintVars(item.tint)}
              >
                <span className="hf-navi-icon hf-mega-icon">
                  <Icon name={item.icon} size={19} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-ink">{item.label}</span>
                  <span className="block truncate text-xs text-ink-soft">{item.blurb}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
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
        className="hf-chip h-10 w-10 justify-center !p-0"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
          {open ? (
            <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M3 5h12M3 9h8M3 13h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </button>
      {open && (
        <nav id="mobile-nav" aria-label="main" className="hf-mega hf-pop hf-mega-mobile">
          <div className="grid grid-cols-3 gap-1.5">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                data-tour={item.tour}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="hf-mega-tile flex-col !items-center text-center"
                style={tintVars(item.tint)}
              >
                <span className="hf-navi-icon hf-mega-icon">
                  <Icon name={item.icon} size={19} />
                </span>
                <span className="text-xs font-bold text-ink">{item.label}</span>
              </Link>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {MORE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="hf-mega-tile"
                style={tintVars(item.tint)}
              >
                <span className="hf-navi-icon">
                  <Icon name={item.icon} size={16} />
                </span>
                <span className="truncate text-sm font-semibold text-ink">{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
