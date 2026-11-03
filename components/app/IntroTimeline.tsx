"use client";

import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

export type IntroStatus = 0 | 1 | 2; // requested, accepted, meeting booked

export function IntroTimeline({ name, status }: { name: string; status: IntroStatus }) {
  const { t } = useI18n();
  const steps = [t("app.statusRequested"), t("app.statusAccepted"), t("app.statusMeeting")];

  return (
    <div className="rounded-2xl border border-line bg-surface p-4" data-tour="intro-timeline">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{t("app.statusTitle")}</p>
      <p className="mt-1 font-semibold">{name}</p>
      <ol className="mt-4 flex items-start">
        {steps.map((label, i) => {
          const done = i <= status;
          return (
            <li key={label} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && (
                <span className="absolute right-1/2 top-[9px] h-0.5 w-full bg-line" aria-hidden>
                  <motion.span
                    className="block h-full origin-left bg-green"
                    initial={false}
                    animate={{ scaleX: done ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  />
                </span>
              )}
              <motion.span
                initial={false}
                animate={{ scale: done ? 1 : 0.85 }}
                className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 ${done ? "border-green bg-green" : "border-line bg-paper"}`}
              >
                {done && (
                  <svg viewBox="0 0 16 16" className="h-3 w-3 text-paper" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                )}
              </motion.span>
              <span className={`mt-2 text-xs ${done ? "font-semibold text-ink" : "text-muted"}`}>{label}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[11px] text-muted">{t("app.statusSimulated")}</p>
    </div>
  );
}
