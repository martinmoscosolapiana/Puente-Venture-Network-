"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { HeroMap } from "@/components/HeroMap";
import { Topography } from "@/components/Topography";
import { Disclaimer } from "@/components/Trust";
import { PARTNERS } from "@/content/partners";
import { PROBLEM_STATS } from "@/content/stats";
import { COLOMBIA_PATH, OUTLINE_VIEWBOX, project } from "@/lib/colombia-outline";
import { SHOW_PARTNERS } from "@/lib/config";
import { CITY_POINTS, memberCity } from "@/lib/data";
import { useDirectory } from "@/lib/directory";
import { useI18n } from "@/lib/i18n";

const Section = ({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`scroll-mt-20 ${className}`}>
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">{children}</div>
  </section>
);

const Eyebrow = ({ children }: { children: React.ReactNode }) => <p className="text-sm font-semibold uppercase tracking-widest text-caribe">{children}</p>;

export function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden">
      <Topography />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-maiz/30 blur-3xl" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 md:grid-cols-[1.2fr_1fr] md:pb-24 md:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-maiz" aria-hidden />
            {t("site.hero.eyebrow")}
          </p>
          <h1 className="mt-5 text-[2.1rem] font-semibold leading-[1.08] sm:text-5xl lg:text-[3.35rem]">{t("site.hero.title")}</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{t("site.hero.sub")}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3" data-demo="hero-ctas">
            <Link href="/apply?type=startup" className="rounded-full bg-green px-5 py-3 font-medium text-paper shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              {t("site.hero.ctaStartup")}
            </Link>
            <Link href="/apply?type=investor" className="rounded-full bg-ink px-5 py-3 font-medium text-paper shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              {t("site.hero.ctaInvestor")}
            </Link>
            <Link href="/apply?type=incubator" className="px-1 text-sm font-medium underline decoration-maiz decoration-2 underline-offset-4 hover:text-caribe">
              {t("site.hero.ctaIncubator")}
            </Link>
          </div>
        </div>
        <HeroMap className="mx-auto w-full max-w-[340px] md:max-w-[400px]" />
      </div>
    </section>
  );
}

export function Problem() {
  const { t, pick } = useI18n();
  return (
    <Section id="problema" className="border-y border-line bg-surface">
      <Eyebrow>{t("site.problem.eyebrow")}</Eyebrow>
      <h2 className="mt-2 max-w-2xl text-3xl font-semibold sm:text-4xl">{t("site.problem.title")}</h2>
      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {PROBLEM_STATS.map((s, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ delay: i * 0.1 }}
            className={`flex flex-col rounded-3xl border p-6 ${s.value ? "border-line bg-paper" : "border-dashed border-ochre bg-paper"}`}
          >
            <p className={`font-serif font-semibold leading-none ${s.value ? "text-5xl text-achiote" : "text-lg text-ochre"}`}>{s.value ?? t("site.problem.placeholderValue")}</p>
            <p className="mt-4 flex-1">{s.label ? pick(s.label) : <span className="text-ochre">{t("site.problem.placeholderLabel")}</span>}</p>
            <p className="mt-4 text-xs text-muted">
              {s.source ? (
                <>
                  {t("common.source")}:{" "}
                  <a href={s.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">{s.source.name}</a>
                </>
              ) : (
                <span className="text-ochre">{t("site.problem.placeholderSource")}</span>
              )}
            </p>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}

export function HowItWorks() {
  const { t } = useI18n();
  const steps = ["apply", "verify", "connect"];
  return (
    <Section id="como-funciona">
      <Eyebrow>{t("site.how.eyebrow")}</Eyebrow>
      <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("site.how.title")}</h2>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((k, i) => (
          <li key={k} className="relative rounded-3xl border border-line bg-surface p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-maiz font-serif text-lg font-semibold text-[#1b1a17]">{i + 1}</span>
            <h3 className="mt-4 text-xl font-semibold">{t(`site.how.${k}.title`)}</h3>
            <p className="mt-2 text-muted">{t(`site.how.${k}.body`)}</p>
            {i < steps.length - 1 && <span className="absolute -right-3 top-1/2 hidden h-0.5 w-6 bg-maiz md:block" aria-hidden />}
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function WhoFor() {
  const { t, list } = useI18n();
  const groups = [
    { key: "startups", href: "/apply?type=startup", tone: "bg-green", text: "text-paper" },
    { key: "investors", href: "/apply?type=investor", tone: "bg-caribe", text: "text-white" },
    { key: "accelerators", href: "/apply?type=incubator", tone: "bg-achiote", text: "text-white" },
  ];
  return (
    <Section id="para-quien" className="border-y border-line bg-surface">
      <Eyebrow>{t("site.who.eyebrow")}</Eyebrow>
      <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("site.who.title")}</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {groups.map((g) => (
          <article key={g.key} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-paper">
            <div className={`${g.tone} ${g.text} px-6 py-5`}>
              <h3 className="text-2xl font-semibold">{t(`site.who.${g.key}.title`)}</h3>
            </div>
            <ul className="flex-1 space-y-3 p-6">
              {list(`site.who.${g.key}.benefits`).map((b) => (
                <li key={b} className="flex gap-2.5 text-sm">
                  <svg viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0 text-green" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {b}
                </li>
              ))}
            </ul>
            <div className="px-6 pb-6">
              <Link href={g.href} className="inline-block rounded-full border border-ink/20 px-4 py-2 text-sm font-medium transition hover:border-ink">
                {t(`site.who.${g.key}.cta`)}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function TrustSection() {
  const { t } = useI18n();
  const items = ["mustPass", "call", "reverify"];
  return (
    <Section id="confianza">
      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <Eyebrow>{t("site.trust.eyebrow")}</Eyebrow>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("site.trust.title")}</h2>
          <p className="mt-4 text-muted">{t("site.trust.lede")}</p>
          <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-green-soft px-2.5 py-1 text-sm font-medium text-green">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
              {t("site.trust.badgeExample")}
            </span>
            <span className="max-w-[14rem] text-xs text-muted">{t("site.trust.badgeNote")}</span>
          </div>
          <Disclaimer className="mt-6 max-w-md text-xs" />
        </div>
        <ol className="space-y-3">
          {items.map((k, i) => (
            <li key={k} className="flex gap-4 rounded-3xl border border-line bg-surface p-5">
              <span className="font-serif text-3xl font-semibold text-caribe">0{i + 1}</span>
              <div>
                <h3 className="font-semibold">{t(`site.trust.${k}.title`)}</h3>
                <p className="mt-1 text-sm text-muted">{t(`site.trust.${k}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** Anonymised: one glowing dot per city, sized by how many members are there. No names. */
export function MapPreview() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { allPublic } = useDirectory();
  const dots = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of allPublic) {
      const c = memberCity(m);
      if (CITY_POINTS[c]) counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    return [...counts.entries()].map(([city, n]) => ({ city, n, xy: project(...CITY_POINTS[city]) }));
  }, [allPublic]);

  return (
    <Section id="mapa" className="overflow-hidden bg-[#11140f] text-[#ece6da]">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_1fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-maiz">{t("site.map.eyebrow")}</p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("site.map.title")}</h2>
          <p className="mt-4 text-[#a39d90]">{t("site.map.body")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/apply" className="rounded-full bg-maiz px-5 py-2.5 font-medium text-[#1b1a17]">{t("site.map.cta")}</Link>
            <Link href="/demo" className="rounded-full border border-[#ece6da]/30 px-5 py-2.5 font-medium">{t("nav.viewApp")}</Link>
          </div>
        </div>
        <svg viewBox={OUTLINE_VIEWBOX} className="mx-auto w-full max-w-[360px]" role="img" aria-label={t("site.map.aria")}>
          <path d={COLOMBIA_PATH} fill="#191d16" stroke="#74ad8e" strokeOpacity="0.5" strokeWidth="1.5" />
          {dots.map((d, i) => {
            const r = 6 + Math.sqrt(d.n) * 4;
            return (
              <g key={d.city}>
                {!reduce && (
                  <motion.circle cx={d.xy[0]} cy={d.xy[1]} r={r} fill="#f2c230" initial={{ opacity: 0.5, scale: 1 }} animate={{ opacity: [0.45, 0], scale: [1, 2.6] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.35 }} style={{ transformOrigin: `${d.xy[0]}px ${d.xy[1]}px` }} />
                )}
                <circle cx={d.xy[0]} cy={d.xy[1]} r={r * 1.8} fill="#f2c230" opacity="0.15" />
                <circle cx={d.xy[0]} cy={d.xy[1]} r={r * 0.55} fill="#f2c230" />
              </g>
            );
          })}
        </svg>
      </div>
    </Section>
  );
}

/** Partner logos. Hidden until SHOW_PARTNERS is true and partners exist (with written permission). */
export function Ecosystem() {
  const { t } = useI18n();
  if (!SHOW_PARTNERS || PARTNERS.length === 0) return null;
  return (
    <Section id="ecosistema">
      <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-muted">{t("site.ecosystem.title")}</h2>
      <ul className="mt-8 flex flex-wrap items-center justify-center gap-10">
        {PARTNERS.map((p) => (
          <li key={p.name}>
            <a href={p.url} target="_blank" rel="noreferrer" className="block opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0">
              <Image src={p.logo} alt={p.name} width={140} height={48} className="h-10 w-auto" />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function FAQ() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  const qs = ["cost", "who", "verification", "privacy", "advice", "diaspora"];
  return (
    <Section id="faq" className="border-t border-line">
      <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{t("site.faq.title")}</h2>
        </div>
        <ul className="divide-y divide-line rounded-3xl border border-line bg-surface">
          {qs.map((q, i) => (
            <li key={q}>
              <h3>
                <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium">
                  {t(`site.faq.${q}.q`)}
                  <svg viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 transition-transform ${open === i ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm text-muted">{t(`site.faq.${q}.a`)}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function FinalCTA() {
  const { t } = useI18n();
  return (
    <section className="px-4 pb-16" data-demo="final-cta">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-green px-6 py-14 text-center text-paper md:px-12">
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-maiz/40 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-caribe/50 blur-3xl" aria-hidden />
        <h2 className="relative text-3xl font-semibold sm:text-5xl">{t("site.final.title")}</h2>
        <p className="relative mx-auto mt-4 max-w-xl opacity-85">{t("site.final.body")}</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/apply?type=startup" className="rounded-full bg-maiz px-5 py-3 font-medium text-[#1b1a17]">{t("site.hero.ctaStartup")}</Link>
          <Link href="/apply?type=investor" className="rounded-full bg-paper px-5 py-3 font-medium text-green">{t("site.hero.ctaInvestor")}</Link>
        </div>
      </div>
    </section>
  );
}
