"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ApplicationForm } from "@/components/apply/ApplicationForm";
import { Topography } from "@/components/Topography";
import { Disclaimer } from "@/components/Trust";
import { useI18n } from "@/lib/i18n";
import { RULES } from "@/lib/vetting";
import type { MemberType } from "@/types";

const TABS: MemberType[] = ["startup", "investor", "incubator"];

const ICONS = {
  check: <path d="M4 10.5l3.5 3.5L16 5.5" />,
  gauge: <path d="M3 14a7 7 0 0 1 14 0M10 14l3.5-4.5" />,
  flag: <path d="M5 17V3.5M5 4h9l-2 3.5 2 3.5H5" />,
  video: <path d="M3 6h9v8H3zM12 9l5-3v8l-5-3" />,
};

function Step({ n, icon, title, children, tone = "green" }: { n: number; icon: keyof typeof ICONS; title: string; children: React.ReactNode; tone?: "green" | "clay" }) {
  return (
    <li className="relative flex flex-col rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone === "green" ? "bg-green-soft text-green" : "bg-clay-soft text-clay"}`}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {ICONS[icon]}
          </svg>
        </span>
        <span className="font-serif text-sm text-muted">0{n}</span>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <div className="mt-4 flex-1 text-sm">{children}</div>
    </li>
  );
}

function Chips({ items, tone = "green" }: { items: string[]; tone?: "green" | "clay" }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((x) => (
        <li key={x} className={`rounded-full px-2.5 py-1 text-xs ${tone === "green" ? "bg-green-soft text-green" : "bg-clay-soft text-clay"}`}>
          {x}
        </li>
      ))}
    </ul>
  );
}

/** The vetting process at a glance: four steps, short labels. The full wording sits behind a toggle. */
function HowWeVerify({ type }: { type: MemberType }) {
  const { t } = useI18n();
  const rules = RULES[type];
  const [open, setOpen] = useState(false);
  const max = rules.criteria.length * 5;

  return (
    <div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Step n={1} icon="check" title={t("apply.step1")}>
          <p className="mb-3 text-muted">{t("apply.step1Body")}</p>
          <Chips items={rules.mustPass.map((k) => t(`vetting.${type}.mustPassShort.${k}`))} />
        </Step>

        <Step n={2} icon="gauge" title={t("apply.step2")}>
          {rules.admitAt != null ? (
            <>
              <p className="font-serif text-4xl font-semibold leading-none text-green">
                {rules.admitAt}
                <span className="text-xl text-muted">/{max}</span>
              </p>
              <p className="mt-1 text-xs text-muted">{t("apply.admitAt")}</p>
              {/* One bar per criterion, filled to the admission threshold on average. */}
              <div className="mt-4 flex h-10 items-end gap-1" aria-hidden>
                {rules.criteria.map((c) => (
                  <span key={c.key} className="relative flex-1 rounded-sm bg-line" style={{ height: "100%" }}>
                    <span className={`absolute inset-x-0 bottom-0 rounded-sm ${c.min ? "bg-clay" : "bg-green"}`} style={{ height: `${((c.min ?? rules.admitAt! / rules.criteria.length) / 5) * 100}%` }} />
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">{t(`apply.scoreRule.${type}`)}</p>
            </>
          ) : (
            <p className="text-muted">{t("apply.noScore")}</p>
          )}
        </Step>

        <Step n={3} icon="flag" title={t("apply.step3")} tone="clay">
          <p className="mb-3 text-muted">{t("apply.step3Body")}</p>
          <Chips items={rules.redFlags.map((k) => t(`vetting.${type}.redFlagsShort.${k}`))} tone="clay" />
        </Step>

        <Step n={4} icon="video" title={t("apply.step4")}>
          <p className="font-serif text-4xl font-semibold leading-none text-green">
            15<span className="ml-1 text-xl text-muted">{t("apply.minutes")}</span>
          </p>
          <p className="mt-3 text-muted">{t("apply.step4Body")}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-xs">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M4 10a6 6 0 1 0 2-4.5M4 4v3h3" />
            </svg>
            {t("apply.step4Reverify")}
          </p>
        </Step>
      </ol>

      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted underline-offset-2 hover:text-ink hover:underline">
        {open ? t("apply.hideCriteria") : t("apply.fullCriteria")}
        <svg viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M5 8l5 5 5-5" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
            <div className="mt-3 grid gap-6 rounded-2xl border border-line bg-surface p-5 text-sm md:grid-cols-2">
              <ul className="space-y-2">
                {rules.mustPass.map((k) => (
                  <li key={k} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green" />{t(`vetting.${type}.mustPass.${k}`)}</li>
                ))}
              </ul>
              <div className="space-y-4">
                {rules.criteria.length > 0 && (
                  <ul className="space-y-1.5">
                    {rules.criteria.map((c) => (
                      <li key={c.key}>
                        <span className="font-medium">{t(`vetting.${type}.criteria.${c.key}`)}</span>
                        <span className="block text-xs text-muted">{t(`vetting.${type}.anchors.${c.key}`)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <ul className="space-y-1.5">
                  {rules.redFlags.map((k) => (
                    <li key={k} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />{t(`vetting.${type}.redFlags.${k}`)}</li>
                  ))}
                </ul>
                <p className="text-muted">{t(`apply.callBody.${type}`)}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ApplyInner() {
  const { t } = useI18n();
  const params = useSearchParams();
  const initial = params.get("type") as MemberType | null;
  const [tab, setTab] = useState<MemberType>(initial && TABS.includes(initial) ? initial : "startup");
  const [done, setDone] = useState<{ stored: boolean } | null>(null);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <Topography />
        <div className="relative mx-auto max-w-6xl px-4 py-12 md:py-16">
          <h1 className="text-4xl font-semibold sm:text-5xl">{t("apply.title")}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{t("apply.lede")}</p>
          <div className="mt-8 flex flex-wrap gap-2" role="tablist">
            {TABS.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => {
                  setTab(k);
                  setDone(null);
                }}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${tab === k ? "bg-ink text-paper" : "border border-line bg-surface text-muted hover:text-ink"}`}
              >
                {t(`types.${k}`)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-semibold">{t("apply.criteriaTitle")}</h2>
        <p className="mt-1 text-muted">{t("apply.stepsLede")}</p>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-6">
            <HowWeVerify type={tab} />
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-line bg-surface p-5 md:p-8">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green text-paper">
                  <svg viewBox="0 0 16 16" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3.5 8.5l3 3 6-7" /></svg>
                </div>
                <h2 className="mt-4 text-2xl font-semibold">{t("apply.doneTitle")}</h2>
                <p className="mt-2 text-muted">{t("apply.doneBody")}</p>
                <p className="mt-4 text-xs text-muted">{done.stored ? t("apply.doneStored") : t("apply.doneNotStored")}</p>
                <button type="button" onClick={() => setDone(null)} className="mt-6 text-sm underline underline-offset-2">
                  {t("apply.doneAgain")}
                </button>
              </motion.div>
            ) : (
              <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h2 className="text-2xl font-semibold">{t("apply.formTitle")}</h2>
                <p className="mb-6 text-xs text-muted">{t("apply.formNote")}</p>
                <ApplicationForm type={tab} onDone={setDone} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Disclaimer className="mt-4 text-center text-xs" />
      </section>
    </>
  );
}

export default function ApplyPage() {
  return (
    <Suspense>
      <ApplyInner />
    </Suspense>
  );
}
