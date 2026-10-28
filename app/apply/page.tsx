"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Topography } from "@/components/Topography";
import { useI18n } from "@/lib/i18n";

type Tab = "startup" | "investor" | "diaspora";
const TABS: Tab[] = ["startup", "investor", "diaspora"];
const SECTORS = ["agritech", "fintech", "logistics", "health", "edtech", "climate"];

function Field({ label, name, type = "text", required, placeholder }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm"
      />
    </label>
  );
}

function SelectField({ label, name, options }: { label: string; name: string; options: [string, string][] }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <select name={name} className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm">
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}

function ApplyInner() {
  const { t, list } = useI18n();
  const params = useSearchParams();
  const initial = params.get("type");
  const [tab, setTab] = useState<Tab>(TABS.includes(initial as Tab) ? (initial as Tab) : "startup");
  const [done, setDone] = useState(false);

  const criteria = list(`apply.${tab}Criteria`);
  const tabLabel = { startup: t("apply.tabStartup"), investor: t("apply.tabInvestor"), diaspora: t("apply.tabDiaspora") };
  const sectorOptions = SECTORS.map((s) => [s, t(`sectors.${s}`)] as [string, string]);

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
                  setDone(false);
                }}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${tab === k ? "bg-ink text-paper" : "border border-line bg-surface text-muted hover:text-ink"}`}
              >
                {tabLabel[k]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-2xl font-semibold">{t("apply.criteriaTitle")}</h2>
          <ol className="mt-5 space-y-4">
            {criteria.map((c, i) => (
              <li key={c} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-soft text-xs font-semibold text-green">{i + 1}</span>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 md:p-6">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green text-paper">
                  <svg viewBox="0 0 16 16" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3.5 8.5l3 3 6-7" /></svg>
                </div>
                <h2 className="mt-4 text-2xl font-semibold">{t("apply.doneTitle")}</h2>
                <p className="mt-2 text-muted">{t("apply.doneBody")}</p>
                <p className="mt-4 text-xs text-muted">{t("apply.doneDemoNote")}</p>
                <button type="button" onClick={() => setDone(false)} className="mt-6 text-sm underline underline-offset-2">
                  {t("apply.doneAgain")}
                </button>
              </motion.div>
            ) : (
              <motion.form
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  setDone(true);
                }}
                className="space-y-4"
              >
                <div>
                  <h2 className="text-xl font-semibold">{t("apply.formTitle")}</h2>
                  <p className="text-xs text-muted">{t("apply.formNote")}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t("apply.name")} name="name" required />
                  <Field label={t("apply.email")} name="email" type="email" required />
                </div>
                {tab === "startup" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label={t("apply.company")} name="company" required />
                      <Field label={t("apply.website")} name="website" type="url" />
                      <Field label={t("apply.city")} name="city" required />
                      <SelectField label={t("apply.sector")} name="sector" options={sectorOptions} />
                      <SelectField label={t("apply.stage")} name="stage" options={[["pre-seed", t("stages.pre-seed")], ["seed", t("stages.seed")]]} />
                      <SelectField label={t("apply.raising")} name="raising" options={list("apply.raisingOptions").map((o) => [o, o] as [string, string])} />
                    </div>
                    <Field label={t("apply.traction")} name="traction" placeholder={t("apply.tractionPlaceholder")} required />
                  </>
                )}
                {tab === "investor" && (
                  <>
                    <Field label={t("apply.fund")} name="fund" required />
                    <Field label={t("apply.website")} name="website" type="url" />
                    <Field label={t("apply.lastInvestment")} name="lastInvestment" required />
                    <Field label={t("apply.chequeRange")} name="cheque" placeholder="25,000–250,000" />
                  </>
                )}
                {tab === "diaspora" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label={t("apply.cityAbroad")} name="cityAbroad" required />
                      <Field label={t("apply.linkedin")} name="linkedin" type="url" required />
                    </div>
                    <Field label={t("apply.connection")} name="connection" required />
                    <Field label={t("apply.experience")} name="experience" required />
                    <fieldset className="text-sm">
                      <legend className="font-medium">{t("apply.offer")}</legend>
                      <div className="mt-2 flex flex-wrap gap-4">
                        {(["mentoring", "angel", "intros"] as const).map((o) => (
                          <label key={o} className="flex items-center gap-2">
                            <input type="checkbox" name="offer" value={o} className="h-4 w-4 accent-[var(--green)]" />
                            {t(`offering.${o}`)}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </>
                )}
                <button type="submit" className="w-full rounded-full bg-green py-3 font-medium text-paper transition-opacity hover:opacity-90">
                  {t("apply.submit")}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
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
