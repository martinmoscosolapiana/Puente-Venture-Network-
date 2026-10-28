"use client";

import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function AboutPage() {
  const { t } = useI18n();
  // Placeholder sections for Martin to write.
  const sections = ["why", "research", "verify"];

  return (
    <>
      <PageHero title={t("about.title")} />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-10">
          {sections.map((s) => (
            <article key={s}>
              <h2 className="text-2xl font-semibold">{t(`about.${s}Title`)}</h2>
              {s === "verify" && (
                <p className="mt-3">
                  {t("about.verifySummary")}{" "}
                  <Link href="/apply" className="underline underline-offset-2">{t("nav.apply")}</Link>
                </p>
              )}
              <p className="mt-3 rounded-xl border border-dashed border-line p-4 text-muted italic">{t("about.placeholder")}</p>
            </article>
          ))}
        </div>
        <p className="mt-12 border-t border-line pt-6 font-serif text-xl">{t("about.disclosure")}</p>
      </section>
    </>
  );
}
