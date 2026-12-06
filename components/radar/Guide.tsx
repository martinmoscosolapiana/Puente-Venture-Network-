"use client";

import Link from "next/link";
import { useState } from "react";
import { ARTICLES, GUIDE_CATEGORIES, type GuideCategory } from "@/lib/radar/guide";
import { Icon } from "./ui";

/** Bridge-and-arcs line art for the featured article. */
function GuideArt() {
  return (
    <svg viewBox="0 0 220 220" className="h-48 w-48" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M30 150 Q110 30 190 150" />
      <path d="M20 150h180" />
      <path d="M70 108v42M110 90v60M150 108v42" />
      <circle cx="20" cy="150" r="5" />
      <circle cx="200" cy="150" r="5" />
      <circle cx="110" cy="90" r="5" />
    </svg>
  );
}

export function GuideIndex() {
  const [cat, setCat] = useState<GuideCategory | "All">("All");
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const list = ARTICLES.filter((a) => (cat === "All" || a.category === cat) && (!n || `${a.title} ${a.dek}`.toLowerCase().includes(n)));
  const [first, ...rest] = list;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8 md:pt-16">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">The guide</p>
      <div className="mt-3 grid items-end gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">How to get a job at a Colombian startup</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            No recruiter advice, no listicles. What actually happens at each stage, what to ask, and what to check before you commit, including contracts the Colombian way.
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-3 shadow-sm focus-within:border-verde">
          <Icon name="search" className="h-4 w-4 text-muted" />
          <span className="sr-only">Search the guide</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the guide" className="min-w-0 flex-1 bg-transparent focus:outline-none" />
        </label>
      </div>
      <div className="mt-10 flex items-center gap-1 overflow-x-auto border-b border-line pb-4">
        {(["All", ...GUIDE_CATEGORIES] as const).map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={`shrink-0 rounded-full px-4 py-2 text-sm ${cat === c ? "bg-paper font-semibold shadow-sm ring-1 ring-line" : "text-muted hover:text-ink"}`}>
            {c}
          </button>
        ))}
        <span className="ml-auto hidden shrink-0 text-sm text-muted sm:block">{list.length} articles</span>
      </div>

      {first && (
        <Link href={`/radar/guide/${first.slug}`} className="group relative mt-8 flex min-h-[420px] flex-col justify-end overflow-hidden rounded-3xl bg-bosque p-8 text-white shadow-xl sm:p-12">
          <div className="absolute inset-0 opacity-60 [background:radial-gradient(60%_80%_at_20%_10%,#0b5d3b_0%,transparent_70%),radial-gradient(50%_60%_at_90%_80%,#7fd3a0_0%,transparent_60%)]" aria-hidden />
          <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 text-menta/80 md:block">
            <GuideArt />
          </div>
          <div className="absolute left-8 top-8 flex items-center gap-3 sm:left-12 sm:top-12">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-bosque">
              <Icon name="book" className="h-6 w-6" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">Start here</span>
          </div>
          <div className="relative max-w-xl">
            <h2 className="font-display text-4xl font-bold leading-tight">{first.title}</h2>
            <p className="mt-3 text-white/75">{first.dek}</p>
          </div>
          <div className="relative mt-8 flex items-center justify-between text-sm">
            <span>
              {first.category} · {first.minutes} min read
            </span>
            <span className="flex items-center gap-1 font-medium underline underline-offset-4">
              Read the article <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      )}

      <ol className="mt-10 grid gap-4 md:grid-cols-2">
        {rest.map((a) => (
          <li key={a.slug}>
            <Link href={`/radar/guide/${a.slug}`} className="lift flex h-full flex-col rounded-2xl border border-line bg-paper p-6">
              <span className="font-display text-sm text-muted">{String(ARTICLES.indexOf(a) + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-tight">{a.title}</h3>
              <p className="mt-2 text-muted">{a.dek}</p>
              <p className="mt-auto pt-4 text-sm text-muted">
                {a.category} · {a.minutes} min read
              </p>
            </Link>
          </li>
        ))}
      </ol>
      {list.length === 0 && <p className="mt-10 text-center text-muted">Nothing matches that search.</p>}
    </div>
  );
}
