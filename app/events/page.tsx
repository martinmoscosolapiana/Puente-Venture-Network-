"use client";

import { PageHero } from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function EventsPage() {
  const { t } = useI18n();
  const events = ["medellin", "london"];

  return (
    <>
      <PageHero title={t("events.title")} lede={t("events.lede")} />
      <section className="mx-auto max-w-6xl px-4 py-12">
        <ul className="grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <li key={e} className="rounded-2xl border border-line bg-surface p-6">
              <span className="inline-block rounded-full border border-dashed border-clay px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-clay">
                {t("common.planned")}
              </span>
              <p className="mt-4 font-serif text-lg text-muted">{t(`events.${e}When`)}</p>
              <h2 className="mt-1 text-2xl font-semibold">{t(`events.${e}Title`)}</h2>
              <p className="mt-2 text-muted">{t(`events.${e}Body`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">{t("events.note")}</p>
      </section>
    </>
  );
}
