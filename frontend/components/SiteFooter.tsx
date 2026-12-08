import Link from "next/link";
import { SignMark } from "@/components/SignMark";

type Column = { title: string; fr: string; dot: string; links: { href: string; label: string }[] };

const COLUMNS: Column[] = [
  {
    title: "learn",
    fr: "apprendre",
    dot: "#ff8f6a",
    links: [
      { href: "/learn", label: "the path" },
      { href: "/mirror", label: "practice" },
      { href: "/live", label: "live sentences" },
      { href: "/alphabet", label: "alphabet" },
      { href: "/study", label: "study without a camera" },
    ],
  },
  {
    title: "play",
    fr: "jouer",
    dot: "#ffd66b",
    links: [
      { href: "/play", label: "games" },
      { href: "/quests", label: "quests & challenges" },
      { href: "/leagues", label: "leagues" },
      { href: "/shop", label: "shop" },
      { href: "/stickers", label: "sticker book" },
    ],
  },
  {
    title: "together",
    fr: "ensemble",
    dot: "#7cd6b6",
    links: [
      { href: "/family", label: "family" },
      { href: "/educator", label: "educators" },
      { href: "/progress", label: "goals & progress" },
      { href: "/create-routine", label: "make a lesson" },
      { href: "/flashcards", label: "printable cards" },
    ],
  },
];

const PROMISES = [
  { label: "free, always", tint: "bg-accent-sun text-ink" },
  { label: "camera stays on your device", tint: "bg-accent-mint text-ink" },
  { label: "ASL · LSF", tint: "bg-accent-lilac text-ink" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative text-white/80">
      {/* five fingers of colour along the top edge */}
      <div aria-hidden className="flex h-1.5 w-full">
        <span className="flex-1 bg-[#ff8f6a]" />
        <span className="flex-1 bg-[#ffd66b]" />
        <span className="flex-1 bg-[#7cd6b6]" />
        <span className="flex-1 bg-[#a9b0ff]" />
        <span className="flex-1 bg-[#f2689f]" />
      </div>

      <div className="relative overflow-hidden bg-peri-900">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#7b83f0]/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-[#f2689f]/20 blur-3xl" />

        <div className="container-page relative grid gap-12 pb-10 pt-14 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            <Link href="/" className="group inline-flex items-center gap-3" aria-label="HighFive home">
              <span className="rounded-xl bg-white p-0.5 transition-transform duration-300 group-hover:-rotate-6">
                <SignMark size={38} />
              </span>
              <span className="font-display text-3xl font-bold tracking-tight text-white">
                High<span className="text-[#ff8f6a]">Five</span>
              </span>
            </Link>
            <p className="mt-4 font-display text-xl font-semibold leading-snug text-white">
              every hand has something to say.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              learn sign language with your own hands, one shape at a time. made for curious learners, families and classrooms.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {PROMISES.map((p) => (
                <li key={p.label} className={`rounded-full px-3 py-1 text-xs font-semibold ${p.tint}`}>
                  {p.label}
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: col.dot }} />
                  <span data-fr={col.fr}>{col.title}</span>
                </p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="inline-block text-white/70 transition duration-200 hover:translate-x-0.5 hover:text-white focus-visible:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* side padding keeps this row clear of the corner buddy and the status note */}
        <div className="container-page relative">
          <div className="flex flex-col gap-4 border-t border-white/10 py-6 pb-20 pl-20 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between md:pb-6 md:pl-24 lg:pr-56">
            <p className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <rect x="2.5" y="6" width="9" height="6.5" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
                <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              your camera never leaves your device. no video is recorded or sent.
            </p>
            <div className="flex items-center gap-4">
              <span className="whitespace-nowrap">© {year} HighFive</span>
              <Link href="/login" className="whitespace-nowrap hover:text-white">sign in</Link>
              <a
                href="#main"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                back to top
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
