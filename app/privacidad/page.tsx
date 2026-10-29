"use client";

import { PageHero } from "@/components/PageHero";
import { POLICY } from "@/content/privacy";
import { useI18n } from "@/lib/i18n";

export default function PrivacyPage() {
  const { locale } = useI18n();
  const p = POLICY[locale];
  return (
    <>
      <PageHero title={p.title} lede={p.version} />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <p className="rounded-xl border border-dashed border-ochre p-3 text-sm text-ochre">{p.draft}</p>
        <div className="mt-8 space-y-8">
          {p.sections.map((s) => (
            <article key={s.title}>
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <div className="mt-2 space-y-2 text-muted">
                {s.body.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
