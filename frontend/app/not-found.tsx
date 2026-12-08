import Link from "next/link";
import { Button } from "@/components/Button";
import { BuddyFigure } from "@/modules/buddy/BuddyFigure";

export const metadata = { title: "page not found" };

export default function NotFound() {
  return (
    <section className="container-page flex flex-col items-center py-24 text-center">
      <BuddyFigure size={120} act="look" face="open" className="drop-shadow-[0_18px_24px_rgba(75,110,255,0.3)]" />
      <p className="mt-6 font-display text-sm font-bold uppercase tracking-[0.18em] text-brand-600">404</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">hiffy looked everywhere.</h1>
      <p className="mt-4 max-w-md text-lg text-ink-soft">this page doesn&apos;t exist, or it moved. your path is right where you left it.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button as={Link} href="/learn" size="lg">
          open my path
        </Button>
        <Button as={Link} href="/" variant="ghost" size="lg">
          back home
        </Button>
      </div>
    </section>
  );
}
