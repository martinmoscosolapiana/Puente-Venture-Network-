"use client";

import { motion } from "framer-motion";
import { useStartup } from "@/components/platform/useEntities";
import { VerifiedBadge } from "@/components/Trust";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";
import { reverifyBy } from "@/lib/vetting";

/** Sample timeline for the demo founder's application. */
const STEPS = [
  { key: "applied", date: "2026-08-20" },
  { key: "review", date: "2026-08-27" },
  { key: "call", date: "2026-09-14" },
  { key: "verified", date: "2026-09-14" },
];

export default function StatusPage() {
  const { t, locale } = useI18n();
  const store = useDemoStore();
  const s = useStartup(store.startupId)!;
  const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(locale === "es" ? "es-CO" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-semibold">{t("platform.statusTitle")}</h1>
      <p className="mt-1 text-muted">{t("platform.statusLede", { company: s.name })}</p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-4">
        {STEPS.map((st, i) => (
          <motion.li
            key={st.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12 }}
            className="relative rounded-2xl border border-green bg-surface p-4"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green text-paper" aria-hidden>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3.5 8.5l3 3 6-7" /></svg>
            </span>
            <p className="mt-3 font-semibold">{t(`platform.status.${st.key}`)}</p>
            <p className="text-xs text-muted">{fmt(st.date)}</p>
          </motion.li>
        ))}
      </ol>
      <div className="mt-8 rounded-3xl border border-line bg-surface p-5">
        <VerifiedBadge verifiedAt={s.verifiedAt} />
        <p className="mt-3 text-sm">{t("platform.reverifyOn", { date: s.verifiedAt ? fmt(reverifyBy(s.verifiedAt)) : "—" })}</p>
        <p className="mt-2 text-xs text-muted">{t("platform.scoresPrivate")}</p>
      </div>
    </div>
  );
}
