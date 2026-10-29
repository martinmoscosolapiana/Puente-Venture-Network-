"use client";

import Link from "next/link";
import { HeroMap } from "@/components/HeroMap";
import { StatBlock } from "@/components/StatBlock";
import { Topography } from "@/components/Topography";
import { useI18n } from "@/lib/i18n";

const CARDS = [
  { tab: "startup", title: "home.cardStartupTitle", body: "home.cardStartupBody", dot: "bg-clay" },
  { tab: "investor", title: "home.cardInvestorTitle", body: "home.cardInvestorBody", dot: "bg-green" },
  { tab: "incubator", title: "home.cardIncubatorTitle", body: "home.cardIncubatorBody", dot: "bg-ochre" },
];

export default function Home() {
  const { t } = useI18n();

  return (
    <>
      <section className="relative overflow-hidden">
        <Topography />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-10 md:grid-cols-[1.15fr_1fr] md:pb-20 md:pt-16">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-green">{t("home.eyebrow")}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.05] sm:text-6xl">{t("home.title")}</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{t("home.lede")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/map" className="rounded-full bg-green px-5 py-2.5 font-medium text-paper transition-opacity hover:opacity-90">
                {t("home.ctaMap")}
              </Link>
              <Link href="/apply" className="rounded-full border border-ink/20 px-5 py-2.5 font-medium transition-colors hover:border-ink">
                {t("home.ctaApply")}
              </Link>
            </div>
          </div>
          <HeroMap className="mx-auto w-full max-w-[360px] md:max-w-[420px]" />
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <StatBlock />
          <div className="mt-14 grid gap-4 md:grid-cols-[1fr_1.4fr] md:gap-12">
            <h2 className="text-3xl font-semibold">{t("home.whyTitle")}</h2>
            <p className="text-lg text-muted">{t("home.whyBody")}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <h2 className="text-3xl font-semibold">{t("home.typesTitle")}</h2>
        <p className="mt-2 text-muted">{t("home.typesLede")}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {CARDS.map((c) => (
            <article key={c.tab} className="flex flex-col rounded-2xl border border-line bg-surface p-6">
              <span className={`h-2.5 w-2.5 rounded-full ${c.dot}`} aria-hidden />
              <h3 className="mt-4 text-xl font-semibold">{t(c.title)}</h3>
              <p className="mt-2 flex-1 text-muted">{t(c.body)}</p>
              <Link
                href={`/apply?type=${c.tab}`}
                className="mt-6 self-start rounded-full border border-ink/20 px-4 py-2 text-sm font-medium transition-colors hover:border-ink"
              >
                {t("common.apply")}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <h2 className="text-3xl font-semibold">{t("home.howTitle")}</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <li key={n} className="border-t-2 border-green pt-4">
                <span className="font-serif text-sm text-muted">0{n}</span>
                <h3 className="mt-1 text-xl font-semibold">{t(`home.how${n}Title`)}</h3>
                <p className="mt-2 text-muted">{t(`home.how${n}Body`)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl bg-green p-6 text-paper sm:flex-row sm:items-center md:p-8">
            <div>
              <p className="font-serif text-2xl font-semibold">{t("home.mapNoteTitle")}</p>
              <p className="mt-1 opacity-85">{t("home.mapNoteBody")}</p>
            </div>
            <Link href="/map" className="shrink-0 rounded-full bg-paper px-5 py-2.5 font-medium text-green">
              {t("home.ctaMap")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
