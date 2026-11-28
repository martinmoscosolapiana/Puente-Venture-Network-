"use client";

import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function AboutPage() {
  const { t } = useI18n();

  return (
    <>
      <PageHero title={t("about.title")} lede={t("meta.tagline")} />
      <section className="mx-auto max-w-3xl px-4 py-12">
        <div className="space-y-10">
          <article>
            <h2 className="text-2xl font-bold">{t("about.whyTitle")}</h2>
            <p className="mt-3 text-muted">{t("about.whyBody")}</p>
          </article>
          <article>
            <h2 className="text-2xl font-bold">{t("about.howTitle")}</h2>
            <p className="mt-3 text-muted">{t("about.howBody")}</p>
            <p className="mt-3">
              {t("about.verifySummary")}{" "}
              <Link href="/apply" className="font-semibold text-verde underline underline-offset-2">{t("nav.apply")}</Link>
            </p>
          </article>
          <article>
            <h2 className="text-2xl font-bold">{t("about.notTitle")}</h2>
            <p className="mt-3 text-muted">{t("about.disclosure")}</p>
          </article>
        </div>
      </section>
    </>
  );
}
