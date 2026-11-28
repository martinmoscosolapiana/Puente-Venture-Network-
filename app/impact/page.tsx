"use client";

import { PageHero } from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function ImpactPage() {
  const { t } = useI18n();

  return (
    <>
      <PageHero title={t("impact.title")} lede={t("impact.lede")} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <ul className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="flex flex-col rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-xl font-semibold">{t(`impact.m${n}Title`)}</h2>
              <p className="mt-2 text-muted">{t(`impact.m${n}Def`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">{t("impact.note")}</p>
      </section>
    </>
  );
}
