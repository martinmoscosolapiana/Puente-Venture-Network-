"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { HeroMap } from "@/components/HeroMap";
import { Disclaimer } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";

const Section = ({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`scroll-mt-20 ${className}`}>
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">{children}</div>
  </section>
);

const Eyebrow = ({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) => (
  <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${onDark ? "text-menta" : "text-verde"}`}>{children}</p>
);

const Check = () => (
  <svg viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0 text-verde" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M3.5 8.5l3 3 6-7" />
  </svg>
);

const primaryBtn = "inline-flex items-center justify-center rounded-full bg-verde px-6 py-3 font-semibold text-on-verde shadow-sm transition hover:-translate-y-0.5 hover:bg-verde-hover hover:shadow-md";
const secondaryBtn = "inline-flex items-center justify-center rounded-full border-2 border-verde px-6 py-[0.65rem] font-semibold text-verde transition hover:-translate-y-0.5 hover:bg-niebla";

export function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-niebla" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 md:grid-cols-[1.25fr_1fr] md:pb-24 md:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-verde">
            <span className="h-2 w-2 rounded-full bg-verde" aria-hidden />
            {t("site.hero.eyebrow")}
          </p>
          <h1 className="mt-5 text-[2.2rem] font-bold leading-[1.05] sm:text-5xl lg:text-[3.5rem]">{t("site.hero.title")}</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{t("site.hero.sub")}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/apply?type=startup" className={primaryBtn}>{t("site.hero.ctaFounder")}</Link>
            <Link href="/apply?type=mentor" className={secondaryBtn}>{t("site.hero.ctaSupport")}</Link>
          </div>
        </div>
        <HeroMap className="mx-auto w-full max-w-[340px] md:max-w-[400px]" />
      </div>
    </section>
  );
}

/** What Puente is: a short qualitative paragraph, then the three things the network offers. */
export function WhatIs() {
  const { t } = useI18n();
  const pillars = [
    { key: "network", icon: <path d="M5 6a2 2 0 1 0 0-.01M15 6a2 2 0 1 0 0-.01M10 15a2 2 0 1 0 0-.01M6.5 7.5l2.5 5.5M13.5 7.5 11 13M7 6h6" /> },
    { key: "mentorship", icon: <path d="M7 8a3 3 0 1 0 0-.01M3 17c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5M14 5l3 3-3 3M11 8h6" /> },
    { key: "capital", icon: <path d="M3 15h14M5 15V9M10 15V5M15 15v-4" /> },
  ];
  return (
    <Section id="que-es" className="bg-niebla">
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr] md:items-end">
        <div>
          <Eyebrow>{t("site.what.eyebrow")}</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.what.title")}</h2>
        </div>
        <p className="text-lg text-muted">{t("site.what.body")}</p>
      </div>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {pillars.map((p, i) => (
          <motion.li
            key={p.key}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-3xl border border-line bg-paper p-6"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-verde text-on-verde">
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {p.icon}
              </svg>
            </span>
            <h3 className="mt-4 text-xl font-bold">{t(`site.what.${p.key}.title`)}</h3>
            <p className="mt-2 text-muted">{t(`site.what.${p.key}.body`)}</p>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}

export function HowItWorks() {
  const { t } = useI18n();
  const steps = ["apply", "talk", "connect"];
  return (
    <Section id="como-funciona">
      <Eyebrow>{t("site.how.eyebrow")}</Eyebrow>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.how.title")}</h2>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((k, i) => (
          <li key={k} className="relative rounded-3xl border border-line bg-paper p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-bosque font-display text-lg font-bold text-menta">{i + 1}</span>
            <h3 className="mt-4 text-xl font-bold">{t(`site.how.${k}.title`)}</h3>
            <p className="mt-2 text-muted">{t(`site.how.${k}.body`)}</p>
            {i < steps.length - 1 && <span className="absolute -right-3 top-1/2 hidden h-0.5 w-6 bg-verde md:block" aria-hidden />}
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function WhoFor() {
  const { t, list } = useI18n();
  const groups = [
    { key: "founders", href: "/apply?type=startup" },
    { key: "diaspora", href: "/apply?type=mentor", featured: true },
    { key: "investors", href: "/apply?type=investor" },
  ];
  return (
    <Section id="para-quien" className="bg-niebla">
      <Eyebrow>{t("site.who.eyebrow")}</Eyebrow>
      <h2 className="mt-2 max-w-3xl text-3xl font-bold sm:text-4xl">{t("site.who.title")}</h2>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {groups.map((g) => (
          <article key={g.key} className={`flex flex-col overflow-hidden rounded-3xl border bg-paper ${g.featured ? "border-verde ring-2 ring-verde" : "border-line"}`}>
            <div className={`${g.featured ? "on-dark bg-bosque text-white" : "bg-verde text-on-verde"} px-6 py-5`}>
              {g.featured && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-menta">{t("site.who.heart")}</p>}
              <h3 className="text-2xl font-bold">{t(`site.who.${g.key}.title`)}</h3>
            </div>
            <ul className="flex-1 space-y-3 p-6">
              {list(`site.who.${g.key}.benefits`).map((b) => (
                <li key={b} className="flex gap-2.5 text-sm">
                  <Check />
                  {b}
                </li>
              ))}
            </ul>
            <div className="px-6 pb-6">
              <Link href={g.href} className="inline-block rounded-full border-2 border-verde px-4 py-2 text-sm font-semibold text-verde transition hover:bg-niebla">
                {t(`site.who.${g.key}.cta`)}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

/** Why mentor with Puente: incentives, what we ask, and a call to action. */
export function Mentors() {
  const { t, list } = useI18n();
  const perks = [
    { key: "giveBack", icon: <path d="M10 17s-6-3.6-6-8a3.2 3.2 0 0 1 6-1.6A3.2 3.2 0 0 1 16 9c0 4.4-6 8-6 8z" /> },
    { key: "flexible", icon: <path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6v4l2.5 2.5" /> },
    { key: "fit", icon: <path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" /> },
    { key: "earlyLook", icon: <path d="M2.5 10S5.5 4.5 10 4.5 17.5 10 17.5 10 14.5 15.5 10 15.5 2.5 10 2.5 10zM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" /> },
    { key: "community", icon: <path d="M7 8a2.5 2.5 0 1 0 0-.01M14 8.5a2 2 0 1 0 0-.01M2.5 16c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M12.5 12.2c.5-.3 1-.4 1.5-.4 2 0 3.5 1.6 3.5 3.7" /> },
    { key: "free", icon: <path d="M4 10.5l3.5 3.5L16 5.5" /> },
  ];
  return (
    <section id="mentores" className="on-dark scroll-mt-20 bg-bosque text-white">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-end">
          <div>
            <Eyebrow onDark>{t("site.mentors.eyebrow")}</Eyebrow>
            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.mentors.title")}</h2>
          </div>
          <p className="text-lg text-white/85">{t("site.mentors.lede")}</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {perks.map((p, i) => (
            <motion.li
              key={p.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: (i % 3) * 0.08 }}
              className="rounded-3xl border border-white/15 bg-white/5 p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-menta text-[#08442B]">
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {p.icon}
                </svg>
              </span>
              <h3 className="mt-4 text-lg font-bold">{t(`site.mentors.${p.key}.title`)}</h3>
              <p className="mt-2 text-sm text-white/85">{t(`site.mentors.${p.key}.body`)}</p>
            </motion.li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-6 rounded-3xl border border-white/15 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-bold text-menta">{t("site.mentors.askTitle")}</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/90">
              {list("site.mentors.ask").map((a) => (
                <li key={a} className="flex gap-2.5">
                  <svg viewBox="0 0 16 16" className="mt-0.5 h-4 w-4 shrink-0 text-menta" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <Link href="/apply?type=mentor" className="inline-flex shrink-0 items-center justify-center rounded-full bg-menta px-6 py-3 font-semibold text-[#08442B] transition hover:-translate-y-0.5">
            {t("site.mentors.cta")}
          </Link>
        </div>
      </div>
    </section>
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
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.trust.title")}</h2>
          <p className="mt-4 text-muted">{t("site.trust.lede")}</p>
          <Disclaimer className="mt-6 max-w-md text-sm" />
        </div>
        <ol className="space-y-3">
          {items.map((k, i) => (
            <li key={k} className="flex gap-4 rounded-3xl border border-line bg-niebla p-5">
              <span className="font-display text-3xl font-bold text-verde">0{i + 1}</span>
              <div>
                <h3 className="font-bold">{t(`site.trust.${k}.title`)}</h3>
                <p className="mt-1 text-sm text-muted">{t(`site.trust.${k}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

export function FAQ() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  const qs = ["cost", "invest", "abroad", "mentorTime", "who", "reply", "verification", "privacy"];
  return (
    <Section id="faq" className="bg-niebla">
      <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.faq.title")}</h2>
        </div>
        <ul className="divide-y divide-line rounded-3xl border border-line bg-paper">
          {qs.map((q, i) => (
            <li key={q}>
              <h3>
                <button
                  type="button"
                  id={`faq-q-${q}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  aria-controls={`faq-a-${q}`}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold"
                >
                  {t(`site.faq.${q}.q`)}
                  <svg viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 text-verde transition-transform ${open === i ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    id={`faq-a-${q}`}
                    role="region"
                    aria-labelledby={`faq-q-${q}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-muted">{t(`site.faq.${q}.a`)}</p>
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
    <section className="px-4 py-16">
      <div className="on-dark relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-bosque px-6 py-14 text-center text-white md:px-12">
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-verde/70 blur-3xl" aria-hidden />
        <h2 className="relative text-3xl font-bold sm:text-5xl">{t("site.final.title")}</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-white/85">{t("site.final.body")}</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/apply?type=startup" className="rounded-full bg-menta px-6 py-3 font-semibold text-bosque transition hover:-translate-y-0.5">{t("site.hero.ctaFounder")}</Link>
          <Link href="/apply?type=mentor" className="rounded-full border-2 border-white px-6 py-[0.65rem] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10">{t("site.hero.ctaSupport")}</Link>
        </div>
      </div>
    </section>
  );
}
