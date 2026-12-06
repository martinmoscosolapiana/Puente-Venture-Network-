import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/radar/ui";
import { ARTICLES, articleBySlug } from "@/lib/radar/guide";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  return { title: a?.title ?? "Guide" };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const i = ARTICLES.indexOf(a);
  const next = ARTICLES[(i + 1) % ARTICLES.length];
  return (
    <article className="mx-auto max-w-2xl px-4 pb-20 pt-10 sm:px-8">
      <Link href="/radar/guide" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" /> The guide
      </Link>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
        {a.category} · {a.minutes} min read
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{a.title}</h1>
      <p className="mt-4 text-xl leading-relaxed text-muted">{a.dek}</p>
      <div className="mt-10 space-y-10">
        {a.sections.map((s) => (
          <section key={s.h}>
            <h2 className="font-display text-2xl font-semibold">{s.h}</h2>
            {s.p.map((p) => (
              <p key={p} className="mt-3 text-lg leading-relaxed text-ink/85">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
      <Link href={`/radar/guide/${next.slug}`} className="lift mt-16 block rounded-2xl border border-line bg-paper p-6">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Next article</span>
        <span className="mt-2 flex items-center justify-between gap-4 font-display text-xl font-semibold">
          {next.title} <Icon name="arrow" />
        </span>
      </Link>
    </article>
  );
}
