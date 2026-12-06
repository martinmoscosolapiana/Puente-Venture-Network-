"use client";

import { useTx } from "./bits";

type T = { es: string; en: string };

/** Page heading for the job-seeker pages, in the visitor's language. */
export function PageIntro({ eyebrow, title, lead, children }: { eyebrow?: T; title: T; lead?: T; children?: React.ReactNode }) {
  const { locale } = useTx();
  return (
    <header className="mb-6 max-w-3xl">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-verde">{eyebrow[locale]}</p>}
      <h1 className="mt-1 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{title[locale]}</h1>
      {lead && <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{lead[locale]}</p>}
      {children}
    </header>
  );
}
