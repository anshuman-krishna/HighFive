import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
};

export function PageIntro({ eyebrow, title, body, children }: Props) {
  return (
    <header className="flex flex-col gap-3">
      <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-soft ring-1 ring-brand-500/15 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-brand-400 to-accent-lilac" aria-hidden />
        {eyebrow}
      </p>
      <h1 className="font-display text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
      {body && <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{body}</p>}
      {children}
    </header>
  );
}
