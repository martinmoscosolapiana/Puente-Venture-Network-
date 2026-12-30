"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { HeroMap } from "@/components/HeroMap";
import { Disclaimer } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";
import { InterestForm } from "./InterestForm";
import { BATCH_FORM_URL } from "@/lib/config";

/* ---------- Shared building blocks ---------- */

type Tone = "white" | "cream" | "green";
const TONE: Record<Tone, string> = {
  white: "bg-paper",
  cream: "bg-crema",
  green: "on-dark bg-bosque text-white",
};

const Section = ({ id, tone = "white", children, className = "" }: { id?: string; tone?: Tone; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`scroll-mt-20 ${TONE[tone]} ${className}`}>
    <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">{children}</div>
  </section>
);

const Eyebrow = ({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) => (
  <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${onDark ? "text-menta" : "text-verde"}`}>{children}</p>
);

/** Fades and slides content up as it scrolls into view. */
export function Reveal({ children, delay = 0, className = "", as = "div" }: { children: React.ReactNode; delay?: number; className?: string; as?: "div" | "li" }) {
  const M = as === "li" ? motion.li : motion.div;
  return (
    <M initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.5, delay, ease: [0.2, 0.7, 0.2, 1] }} className={className}>
      {children}
    </M>
  );
}

const Icon = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const ICONS = {
  target: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 9.5v1",
  mentor: "M7 8a2.5 2.5 0 1 0 0-.01M2.5 16c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M13 6l3 3-3 3M11 9h5",
  eye: "M2.5 10S5.5 4.5 10 4.5 17.5 10 17.5 10 14.5 15.5 10 15.5 2.5 10 2.5 10zM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  calendar: "M4 5h12v11H4zM4 8.5h12M7.5 3v3.5M12.5 3v3.5",
  pen: "M4 16l1-4 8-8 3 3-8 8-4 1zM11.5 5.5l3 3",
  flag: "M5 17V3.5M5 4h9l-2 3.5 2 3.5H5",
  link: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1",
  rocket: "M10 13l-3-3c1.5-4 4.5-6.5 9-7-.5 4.5-3 7.5-7 9zM7 10l-3 .5 2-3h3M10 13l-.5 3 3-2v-3M5.5 14.5l-2 2",
  check: "M4 10.5l3.5 3.5L16 5.5",
} as const;

const primaryBtn =
  "inline-flex items-center justify-center rounded-full bg-verde px-6 py-3 font-semibold text-on-verde shadow-sm transition hover:-translate-y-0.5 hover:bg-sol hover:text-on-sol hover:shadow-md";
const secondaryBtn =
  "inline-flex items-center justify-center rounded-full border-2 border-verde px-6 py-[0.65rem] font-semibold text-verde transition hover:-translate-y-0.5 hover:border-sol hover:bg-sol hover:text-on-sol";

/* ---------- Hero ---------- */

export function Hero() {
  const { t, locale } = useI18n();
  return (
    <section className="relative overflow-hidden bg-paper">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-niebla" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-start gap-2 px-4 pb-10 pt-10 md:grid-cols-[1.15fr_1fr] md:gap-8 md:pb-16 md:pt-16">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="inline-flex items-start gap-2 rounded-2xl bg-sol px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-on-sol shadow-sm sm:items-center sm:rounded-full">
            <span className="mt-[0.3rem] h-2 w-2 shrink-0 animate-pulse rounded-full bg-on-sol sm:mt-0" aria-hidden />
            <span>{t("site.hero.badge")}</span>
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="mt-5 text-[2.35rem] font-bold leading-[1.04] sm:text-5xl lg:text-[3.6rem]">
            {t("site.hero.title")}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.16 }} className="mt-5 max-w-xl text-lg text-muted">
            {t("site.hero.sub")}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.24 }} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a href={BATCH_FORM_URL} target="_blank" rel="noopener noreferrer" className={primaryBtn}>{t("site.hero.ctaApply")}</a>
            <Link href="/apply?type=mentor" className={secondaryBtn}>{t("site.hero.ctaMentor")}</Link>
          </motion.div>
          <p className="mt-3 text-sm font-semibold text-muted">{t("site.hero.dates")}</p>
        </div>
        <HeroMap locale={locale} className="mx-auto -mt-2 w-full max-w-[360px] md:-mt-12 md:max-w-[460px]" />
      </div>
    </section>
  );
}

/* ---------- Why Puente is different (strip) ---------- */

export function DifferentStrip() {
  const { t, list } = useI18n();
  return (
    <section aria-labelledby="different-title" className="on-dark bg-bosque text-white">
      <div className="mx-auto max-w-6xl px-4 py-7">
        <h2 id="different-title" className="text-xs font-bold uppercase tracking-[0.2em] text-sol">{t("site.different.title")}</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm font-semibold sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 md:text-base">
          {list("site.different.items").map((item, i) => (
            <li key={item} className="flex items-center gap-3">
              {i > 0 && <span className="hidden h-1.5 w-1.5 rounded-full bg-sol sm:inline-block" aria-hidden />}
              <span className="sm:hidden" aria-hidden>
                <Icon d={ICONS.check} className="h-4 w-4 text-sol" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- What you get in 2 months ---------- */

export function WhatYouGet() {
  const { t, list } = useI18n();
  const cards = [
    { key: "goal", icon: ICONS.target },
    { key: "mentors", icon: ICONS.mentor },
    { key: "investors", icon: ICONS.eye },
    { key: "events", icon: ICONS.calendar },
  ];
  return (
    <Section id="que-obtienes" tone="cream">
      <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-4">
          <span className="font-display text-[5.5rem] font-bold leading-[0.8] text-verde sm:text-[7rem]" aria-hidden>
            2
          </span>
          <div>
            <Eyebrow>{t("site.get.eyebrow")}</Eyebrow>
            <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{t("site.get.title")}</h2>
          </div>
        </div>
        <p className="max-w-md text-muted">{t("site.get.lede")}</p>
      </Reveal>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <Reveal as="li" key={c.key} delay={i * 0.08} className="lift flex flex-col rounded-3xl border border-line bg-paper p-6 hover:border-verde">
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-verde text-on-verde">
                <Icon d={c.icon} />
              </span>
              <span className="font-display text-4xl font-bold text-line" aria-hidden>
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-5 text-xl font-bold">{t(`site.get.${c.key}.title`)}</h3>
            <p className="mt-2 text-sm text-muted">{t(`site.get.${c.key}.body`)}</p>
            {list(`site.get.${c.key}.chips`).length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {list(`site.get.${c.key}.chips`).map((chip) => (
                  <li key={chip} className="rounded-full bg-niebla px-2.5 py-1 text-xs font-semibold text-verde">
                    {chip}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- How it works: 4-step timeline ---------- */

export function HowItWorks() {
  const { t } = useI18n();
  const steps = [
    { key: "apply", icon: ICONS.pen },
    { key: "goal", icon: ICONS.flag },
    { key: "match", icon: ICONS.link },
    { key: "work", icon: ICONS.rocket },
  ];
  return (
    <Section id="como-funciona">
      <Reveal>
        <Eyebrow>{t("site.how.eyebrow")}</Eyebrow>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.how.title")}</h2>
      </Reveal>
      <ol className="relative mt-12 grid gap-8 md:grid-cols-4 md:gap-6">
        {/* The line that ties the steps together: vertical on phones, horizontal from md up. */}
        <span className="absolute bottom-6 left-[1.6rem] top-6 w-0.5 bg-line md:bottom-auto md:left-8 md:right-8 md:top-[1.6rem] md:h-0.5 md:w-auto" aria-hidden />
        {steps.map((s, i) => (
          <Reveal as="li" key={s.key} delay={i * 0.12} className="relative flex gap-5 md:flex-col md:gap-0">
            <span className="relative z-10 flex h-[3.25rem] w-[3.25rem] shrink-0 items-center justify-center rounded-full border-4 border-paper bg-verde text-on-verde shadow-sm">
              <Icon d={s.icon} className="h-6 w-6" />
            </span>
            <div className="md:mt-5">
              <p className="font-display text-5xl font-bold leading-none text-verde">{i + 1}</p>
              <p className="mt-2 inline-block rounded-full bg-sol px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-on-sol">{t(`site.how.${s.key}.when`)}</p>
              <h3 className="mt-3 text-xl font-bold">{t(`site.how.${s.key}.title`)}</h3>
              <p className="mt-2 text-sm text-muted">{t(`site.how.${s.key}.body`)}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Mentors ---------- */

/** Why mentor with Puente: incentives, what we ask, and a call to action. */
export function Mentors() {
  const { t, list } = useI18n();
  const perks = [
    { key: "giveBack", icon: "M10 17s-6-3.6-6-8a3.2 3.2 0 0 1 6-1.6A3.2 3.2 0 0 1 16 9c0 4.4-6 8-6 8z" },
    { key: "flexible", icon: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6v4l2.5 2.5" },
    { key: "fit", icon: ICONS.target },
    { key: "earlyLook", icon: ICONS.eye },
    { key: "community", icon: "M7 8a2.5 2.5 0 1 0 0-.01M14 8.5a2 2 0 1 0 0-.01M2.5 16c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M12.5 12.2c.5-.3 1-.4 1.5-.4 2 0 3.5 1.6 3.5 3.7" },
    { key: "free", icon: ICONS.check },
  ];
  return (
    <Section id="mentores" tone="green">
      <Reveal className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-end">
        <div>
          <Eyebrow onDark>{t("site.mentors.eyebrow")}</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.mentors.title")}</h2>
        </div>
        <p className="text-lg text-white/85">{t("site.mentors.lede")}</p>
      </Reveal>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {perks.map((p, i) => (
          <Reveal as="li" key={p.key} delay={(i % 3) * 0.08} className="lift rounded-3xl border border-white/15 bg-white/5 p-6 hover:border-sol/60">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-menta text-[#08442B]">
              <Icon d={p.icon} />
            </span>
            <h3 className="mt-4 text-lg font-bold">{t(`site.mentors.${p.key}.title`)}</h3>
            <p className="mt-2 text-sm text-white/85">{t(`site.mentors.${p.key}.body`)}</p>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-10 flex flex-col gap-6 rounded-3xl border border-white/15 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="font-bold text-menta">{t("site.mentors.askTitle")}</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/90">
            {list("site.mentors.ask").map((a) => (
              <li key={a} className="flex gap-2.5">
                <Icon d={ICONS.check} className="mt-0.5 h-4 w-4 shrink-0 text-menta" />
                {a}
              </li>
            ))}
          </ul>
        </div>
        <Link href="/apply?type=mentor" className="inline-flex shrink-0 items-center justify-center rounded-full bg-menta px-6 py-3 font-semibold text-[#08442B] transition hover:-translate-y-0.5 hover:bg-sol hover:text-on-sol">
          {t("site.mentors.cta")}
        </Link>
      </Reveal>
    </Section>
  );
}

/* ---------- Events ---------- */

const EVENTS = ["bogota", "monthly", "demo"] as const;

/** Event cards, each with an inline "Register interest" email form. `heading` is off on the /events page. */
export function Events({ heading = true }: { heading?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Section id="eventos" tone="cream">
      {heading && (
        <Reveal>
          <Eyebrow>{t("site.events.eyebrow")}</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.events.title")}</h2>
          <p className="mt-3 max-w-2xl text-muted">{t("site.events.lede")}</p>
        </Reveal>
      )}
      <ul className={`grid gap-4 md:grid-cols-3 ${heading ? "mt-10" : ""}`}>
        {EVENTS.map((e, i) => (
          <Reveal as="li" key={e} delay={i * 0.08} className="lift flex flex-col rounded-3xl border border-line bg-paper p-6 hover:border-verde">
            <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sol px-3 py-1 text-xs font-bold uppercase tracking-wider text-on-sol">
              <Icon d={ICONS.calendar} className="h-3.5 w-3.5" />
              {t(`site.events.${e}.when`)}
            </p>
            <h3 className="mt-4 text-xl font-bold">{t(`site.events.${e}.title`)}</h3>
            <p className="mt-2 flex-1 text-sm text-muted">{t(`site.events.${e}.body`)}</p>
            <div className="mt-5">
              {open === e ? (
                <InterestForm eventKey={e} eventName={t(`site.events.${e}.title`)} onClose={() => setOpen(null)} />
              ) : (
                <button
                  type="button"
                  onClick={() => setOpen(e)}
                  aria-expanded={false}
                  className="inline-flex w-full items-center justify-center rounded-full border-2 border-verde px-4 py-2.5 text-sm font-semibold text-verde transition hover:border-sol hover:bg-sol hover:text-on-sol sm:w-auto"
                >
                  {t("site.events.register")}
                </button>
              )}
            </div>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- Trust ---------- */

export function TrustSection() {
  const { t } = useI18n();
  const items = ["mustPass", "call", "reverify"];
  return (
    <Section id="confianza">
      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-center">
        <Reveal>
          <Eyebrow>{t("site.trust.eyebrow")}</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.trust.title")}</h2>
          <p className="mt-4 text-muted">{t("site.trust.lede")}</p>
          <Disclaimer className="mt-6 max-w-md text-sm" />
        </Reveal>
        <ol className="space-y-3">
          {items.map((k, i) => (
            <Reveal as="li" key={k} delay={i * 0.08} className="lift flex gap-4 rounded-3xl border border-line bg-niebla p-5">
              <span className="font-display text-4xl font-bold leading-none text-verde">0{i + 1}</span>
              <div>
                <h3 className="font-bold">{t(`site.trust.${k}.title`)}</h3>
                <p className="mt-1 text-sm text-muted">{t(`site.trust.${k}.body`)}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/* ---------- FAQ ---------- */

export function FAQ() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  const qs = ["batch", "cost", "invest", "who", "abroad", "mentorTime", "reply", "privacy"];
  return (
    <Section id="faq" tone="cream">
      <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
        <Reveal>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("site.faq.title")}</h2>
        </Reveal>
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

/* ---------- Final CTA ---------- */

export function FinalCTA() {
  const { t } = useI18n();
  return (
    <section className="on-dark relative overflow-hidden bg-bosque text-white">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sol/15 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-verde/40 blur-3xl" aria-hidden />
      <Reveal className="relative mx-auto max-w-4xl px-4 py-20 text-center md:py-28">
        <h2 className="text-3xl font-bold leading-tight sm:text-5xl">{t("site.final.title")}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/85">{t("site.final.body")}</p>
        <a
          href={BATCH_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-flex items-center justify-center rounded-full bg-sol px-8 py-4 text-lg font-bold text-on-sol shadow-lg transition hover:-translate-y-0.5 hover:bg-white hover:text-[#08442B]"
        >
          {t("site.final.cta")} →
        </a>
      </Reveal>
    </section>
  );
}
