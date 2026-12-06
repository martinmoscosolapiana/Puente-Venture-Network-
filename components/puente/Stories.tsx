"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, LABELS, formatDate, type Category } from "@/lib/puente/model";
import { useTx } from "./bits";

export type StoryView = { id: number; startup_id: string; startup_title: string; first_name: string; role: string; category: Category | null; background: string | null; quote: string | null; video_url: string | null; published_at: string };

/** YouTube, TikTok or Instagram link → privacy-friendly embed URL, or null if unsupported. */
export function embedUrl(url: string): { src: string; vertical: boolean } | null {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\.|^m\./, "");
    if (h === "youtu.be") return { src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`, vertical: false };
    if (h === "youtube.com") {
      const shorts = u.pathname.match(/^\/shorts\/([\w-]+)/);
      if (shorts) return { src: `https://www.youtube-nocookie.com/embed/${shorts[1]}`, vertical: true };
      const v = u.searchParams.get("v");
      if (v) return { src: `https://www.youtube-nocookie.com/embed/${v}`, vertical: false };
    }
    const tt = h.endsWith("tiktok.com") && u.pathname.match(/\/video\/(\d+)/);
    if (tt) return { src: `https://www.tiktok.com/embed/v2/${tt[1]}`, vertical: true };
    const ig = h === "instagram.com" && u.pathname.match(/^\/(reel|p)\/([\w-]+)/);
    if (ig) return { src: `https://www.instagram.com/${ig[1]}/${ig[2]}/embed`, vertical: true };
  } catch {
    /* not a URL */
  }
  return null;
}

/** The video only loads after a tap, so pages stay light on mobile data. */
function LazyVideo({ url, title }: { url: string; title: string }) {
  const { tx } = useTx();
  const [on, setOn] = useState(false);
  const e = embedUrl(url);
  if (!e)
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4">
        {tx("Ver video", "Watch video")}
      </a>
    );
  return on ? (
    <iframe src={e.src} title={title} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className={`w-full rounded-xl border border-line ${e.vertical ? "aspect-[9/16] max-h-[70vh]" : "aspect-video"}`} />
  ) : (
    <button type="button" onClick={() => setOn(true)} className="flex aspect-video w-full items-center justify-center gap-2 rounded-xl bg-ink/90 text-paper hover:bg-ink">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink" aria-hidden>
        ▶
      </span>
      <span className="font-semibold">{tx("Ver video", "Watch video")}</span>
    </button>
  );
}

export function StoryCard({ s, showStartup = true }: { s: StoryView; showStartup?: boolean }) {
  const { tx, locale } = useTx();
  const headline = tx(
    `${s.first_name}, ${s.role} en ${s.startup_title}${s.background ? ` — antes trabajaba en ${s.background}` : ""}`,
    `${s.first_name}, ${s.role} at ${s.startup_title}${s.background ? ` — previously worked at ${s.background}` : ""}`,
  );
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <h3 className="font-display text-lg font-semibold leading-snug">{headline}</h3>
      {s.quote && <blockquote className="border-l-4 border-sol pl-3 leading-relaxed text-ink/90">“{s.quote}”</blockquote>}
      {s.video_url && <LazyVideo url={s.video_url} title={headline} />}
      <p className="mt-auto flex flex-wrap items-center gap-x-3 text-xs text-muted">
        {s.category && <span>{LABELS.category[s.category][locale]}</span>}
        <span>{formatDate(s.published_at.slice(0, 10), locale)}</span>
        {showStartup && (
          <Link href={`/startups/${s.startup_id}`} className="underline underline-offset-2">
            {tx(`Ver ${s.startup_title}`, `See ${s.startup_title}`)}
          </Link>
        )}
      </p>
    </article>
  );
}

export function StoriesBrowser({ stories }: { stories: StoryView[] }) {
  const { tx, locale } = useTx();
  const [cat, setCat] = useState<Category | "">("");
  const cats = CATEGORIES.filter((c) => stories.some((s) => s.category === c));
  const list = stories.filter((s) => !cat || s.category === cat);
  return (
    <div className="space-y-5">
      {cats.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Tipo de rol", "Role type")}>
          {(["", ...cats] as const).map((c) => (
            <button
              key={c || "all"}
              type="button"
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${cat === c ? "border-verde bg-verde text-on-verde" : "border-line bg-paper text-ink hover:border-ink"}`}
            >
              {c ? LABELS.category[c][locale] : tx("Todas", "All")}
            </button>
          ))}
        </div>
      )}
      {list.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((s) => (
            <StoryCard key={s.id} s={s} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-paper p-6 text-center">
          <p className="font-medium">{tx("Pronto publicaremos las primeras historias.", "We'll publish the first stories soon.")}</p>
          <p className="mt-1 text-sm text-muted">
            {tx("Personas reales que llegaron a una startup desde otros trabajos, contadas con su permiso.", "Real people who moved into a startup from other jobs, shared with their permission.")}
          </p>
        </div>
      )}
    </div>
  );
}

export function ProfileStories({ stories }: { stories: StoryView[] }) {
  const { tx } = useTx();
  if (!stories.length) return null;
  return (
    <section aria-labelledby="stories-h" className="mt-10">
      <h2 id="stories-h" className="font-display text-xl font-semibold">{tx("Historias de quienes trabajan aquí", "Stories from people who work here")}</h2>
      <div className="mt-4 grid gap-3">
        {stories.map((s) => (
          <StoryCard key={s.id} s={s} showStartup={false} />
        ))}
      </div>
    </section>
  );
}
