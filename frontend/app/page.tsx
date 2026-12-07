import Link from "next/link";
import { Button } from "@/components/Button";
import { GestureDeck } from "@/components/GestureDeck";
import { SignMarquee } from "@/components/SignMarquee";
import { NightStage } from "@/components/depth/NightStage";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";
import { GESTURE_LIST } from "@/modules/mirror/gestures";
import { TWO_HAND_LIST } from "@/modules/mirror/signs";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <Hero />
      <SignMarquee />
      <Features />
      <HowItWorks />
      <Audience />
      <CallToAction />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-ink/10">
      <div className="absolute inset-0 bg-brand-mesh opacity-70" />
      <div className="noise-overlay" />

      <div className="container-page relative py-24 md:py-28 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-soft backdrop-blur-sm">
              <span aria-hidden>👋</span>
              free, and it runs right in your browser
            </div>

            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl lg:text-[5.5rem]">
              learn{" "}
              <span className="scribble-underline">sign language</span>
              <br />
              with your{" "}
              <span className="text-rainbow">hands</span>.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft">
              HighFive watches your hands through the camera, shows you exactly which
              finger to move, and cheers you on when you get it. Use one hand or both.
              Made for curious learners, families and classrooms.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button as={Link} href="/learn" size="lg">
                start a lesson
                <Arrow />
              </Button>
              <Button as={Link} href="/live" variant="ghost" size="lg">
                try live mode
              </Button>
            </div>

            <dl className="mt-10 flex flex-wrap gap-6 border-t border-ink/10 pt-6">
              <StatChip label="everyday signs" value={String(GESTURE_LIST.length)} />
              <StatChip label="two-hand signs" value={String(TWO_HAND_LIST.length)} />
              <StatChip label="alphabet" value="a to z" />
              <StatChip label="needs an account" value="no" />
            </dl>
          </div>

          <div className="relative flex items-center justify-center lg:justify-end">
            <GestureDeck />
            <div className="absolute -bottom-10 -left-2 hidden sm:block lg:-left-10">
              <div className="relative">
                <BuddyFigure size={112} act="wave" face="happy" className="drop-shadow-[0_18px_24px_rgba(75,110,255,0.3)]" />
                <span className="absolute -top-6 left-20 whitespace-nowrap rounded-2xl rounded-bl-md bg-white px-3 py-1.5 text-sm font-medium shadow-lifted">
                  hi! i&apos;m hiffy
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="font-display text-xl font-bold tracking-tight">{value}</dd>
    </div>
  );
}

function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className="transition-transform duration-200 group-hover:translate-x-0.5"
      aria-hidden
    >
      <path
        d="M3 8 H13 M9 4 L13 8 L9 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type FeatureIcon = "mirror" | "live" | "lessons" | "alphabet" | "study" | "play";

const FEATURES: {
  icon: FeatureIcon;
  title: string;
  description: string;
  href: string;
  color: string;
  tile: string;
}[] = [
  {
    icon: "lessons",
    title: "a path to follow",
    description:
      "seven units laid out like a road you can travel. checkpoints, side roads, and a surprise for hiffy at every milestone.",
    href: "/learn",
    color: "bg-accent-peach",
    tile: "from-accent-peach/60 to-white",
  },
  {
    icon: "mirror",
    title: "practice any sign",
    description:
      "hold a sign up, fill the ring to lock it in, and collect it as a sticker. left hand, right hand or both.",
    href: "/mirror",
    color: "bg-brand-500",
    tile: "from-brand-100 to-white",
  },
  {
    icon: "live",
    title: "live mode",
    description:
      "sign freely and see your words appear as a sentence. it can read them out loud too.",
    href: "/live",
    color: "bg-accent-mint",
    tile: "from-accent-mint/50 to-white",
  },
  {
    icon: "alphabet",
    title: "the alphabet",
    description:
      "every letter gets its own page with a moving demo and words to spell, starting with your name.",
    href: "/alphabet",
    color: "bg-accent-lilac",
    tile: "from-accent-lilac/50 to-white",
  },
  {
    icon: "study",
    title: "study without a camera",
    description:
      "flashcards and quick quizzes that work anywhere, even on the bus with no signal.",
    href: "/study",
    color: "bg-accent-sun",
    tile: "from-accent-sun/50 to-white",
  },
  {
    icon: "play",
    title: "games",
    description:
      "simon says with signs. watch, copy it before the timer runs out, and beat your best score.",
    href: "/play",
    color: "bg-accent-peach",
    tile: "from-accent-peach/50 to-white",
  },
];

function FeatureGlyph({ icon }: { icon: FeatureIcon }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (icon) {
    case "lessons":
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
          <path {...common} d="M4 5.5h7a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H4z" />
          <path {...common} d="M20 5.5h-5a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2h5z" />
        </svg>
      );
    case "mirror":
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
          <rect {...common} x="4" y="3.5" width="16" height="17" rx="5" />
          <path {...common} d="M9.5 15v-4.5a1 1 0 0 1 2 0V9a1 1 0 0 1 2 0v1.5a1 1 0 0 1 2 0V14a3 3 0 0 1-3 3h-.5a2.5 2.5 0 0 1-2.5-2" />
        </svg>
      );
    case "live":
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
          <path {...common} d="M4 7.5A3.5 3.5 0 0 1 7.5 4h9A3.5 3.5 0 0 1 20 7.5v5a3.5 3.5 0 0 1-3.5 3.5H11l-4 4v-4h0.5A3.5 3.5 0 0 1 4 12.5z" />
          <path {...common} d="M8.5 10h7M8.5 13h4" />
        </svg>
      );
    case "alphabet":
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
          <path {...common} d="m4 18 4-12 4 12M5.5 14h5" />
          <path {...common} d="M15 6h3a2.5 2.5 0 0 1 0 5h-3zm0 5h3.5a3.5 3.5 0 0 1 0 7H15z" />
        </svg>
      );
    case "study":
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
          <rect {...common} x="3.5" y="6" width="13" height="14" rx="3" />
          <path {...common} d="M7.5 6V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2" />
        </svg>
      );
    case "play":
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
          <path {...common} d="M7 8h10a4 4 0 0 1 4 4v1.5a3 3 0 0 1-5.4 1.8L14.5 14h-5l-1.1 1.3A3 3 0 0 1 3 13.5V12a4 4 0 0 1 4-4z" />
          <path {...common} d="M7.5 11v2.5M6.25 12.25h2.5" />
          <circle cx="16.5" cy="11.5" r="1" fill="currentColor" />
        </svg>
      );
  }
}

function Features() {
  return (
    <section className="relative py-24">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand-700">what you can do</p>
            <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
              pick how you want to learn
            </h2>
          </div>
          <p className="max-w-sm text-sm text-ink-soft">
            every part of HighFive runs on your own device. the camera picture never leaves your
            browser.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="group relative flex flex-col gap-3 overflow-hidden rounded-3xl border border-white/80 bg-white/85 p-7 shadow-soft backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-lifted"
            >
              <span
                className={`absolute -right-8 -top-8 h-24 w-24 rounded-full ${f.color} opacity-40 blur-2xl transition duration-500 group-hover:opacity-80`}
              />
              <span
                className={`relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${f.tile} text-ink shadow-soft ring-1 ring-ink/5 transition duration-300 group-hover:-rotate-6 group-hover:scale-105`}
              >
                <FeatureGlyph icon={f.icon} />
              </span>
              <h3 className="relative font-display text-xl font-semibold">{f.title}</h3>
              <p className="relative leading-relaxed text-ink-soft">{f.description}</p>
              <span className="relative mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-brand-600">
                open
                <Arrow />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    num: "1",
    title: "watch it",
    detail:
      "a moving demo shows the sign. if it's tricky, it slows down and a guide hand appears over yours.",
    accent: "bg-accent-peach",
  },
  {
    num: "2",
    title: "try it",
    detail:
      "hold your hands up to the camera. each finger lights up green when it's in the right place.",
    accent: "bg-brand-500 text-ink",
  },
  {
    num: "3",
    title: "keep going",
    detail:
      "daily quests, stars, a sticker book and a buddy who dances when you get it right. a few minutes a day adds up fast.",
    accent: "bg-accent-mint",
  },
] as const;

function HowItWorks() {
  return (
    <section className="relative overflow-hidden border-y border-white/70 bg-white/50 py-24 backdrop-blur-sm">
      <div className="container-page relative">
        <p className="text-sm font-semibold text-brand-700">how it works</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          watch, try, keep going
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.num}
              className="relative flex flex-col gap-3 hf-panel p-7"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl ${s.accent} font-display text-base font-bold`}
                >
                  {s.num}
                </span>
                <div className="h-px flex-1 bg-ink/10" />
                {i < STEPS.length - 1 && (
                  <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden>
                    <path
                      d="M1 6 H15 M11 2 L15 6 L11 10"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-ink-faint"
                    />
                  </svg>
                )}
              </div>
              <h3 className="font-display text-xl font-semibold">{s.title}</h3>
              <p className="text-ink-soft leading-relaxed">{s.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Audience() {
  return (
    <section className="py-24">
      <div className="container-page grid gap-6 md:grid-cols-2">
        <AudienceCard
          eyebrow="for families"
          title="learn alongside your child"
          body="give everyone at home their own profile and see how each person is getting on. you don't need to know any signs yet, HighFive teaches both of you."
          href="/family"
          cta="family dashboard"
          accent="from-accent-mint/40 to-accent-peach/30"
          dot="bg-accent-mint"
        />
        <AudienceCard
          eyebrow="for educators"
          title="see who needs a hand"
          body="accuracy over time, the signs each learner finds hardest, and which fingers slip most. build your own routines for the class in a couple of minutes."
          href="/educator"
          cta="educator view"
          accent="from-accent-lilac/40 to-brand-100/50"
          dot="bg-accent-lilac"
        />
      </div>
    </section>
  );
}

function AudienceCard({
  eyebrow,
  title,
  body,
  href,
  cta,
  accent,
  dot,
}: {
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  accent: string;
  dot: string;
}) {
  return (
    <div
      className={`relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-br ${accent} p-8`}
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden />
        {eyebrow}
      </p>
      <h3 className="font-display text-2xl font-bold md:text-3xl">{title}</h3>
      <p className="text-ink-soft leading-relaxed">{body}</p>
      <Button
        as={Link}
        href={href}
        variant="ghost"
        size="sm"
        className="mt-2 w-fit"
      >
        {cta}
        <Arrow />
      </Button>
    </div>
  );
}

function CallToAction() {
  return (
    <section className="relative isolate overflow-hidden py-28 text-white md:py-36">
      <NightStage />
      <div className="container-page relative flex flex-col items-center gap-6 text-center">
        <div className="relative mb-2">
          <div className="absolute inset-x-2 -bottom-3 h-5 rounded-[50%] bg-brand-500/40 blur-xl" aria-hidden />
          <BuddyFigure size={104} act="dance" face="happy" className="relative" />
        </div>
        <p className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/75 backdrop-blur">
          your camera · your pace · your hands
        </p>
        <h2 className="max-w-3xl font-display text-4xl font-bold leading-[1.02] md:text-7xl">
          ready to start <span className="hf-night-word">signing</span>?
        </h2>
        <p className="max-w-md text-lg text-white/65">
          no account, no download. open your camera and go. hiffy&apos;s already warming up.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-4">
          <Button as={Link} href="/learn" variant="primary" size="lg">
            open my path
            <Arrow />
          </Button>
          <Button as={Link} href="/live" variant="dark" size="lg" className="ring-1 ring-white/15">
            try live mode
          </Button>
        </div>
      </div>
    </section>
  );
}
