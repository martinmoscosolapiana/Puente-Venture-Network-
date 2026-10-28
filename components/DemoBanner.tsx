"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useDemo } from "@/lib/demo";
import { useI18n } from "@/lib/i18n";

const TEXT = { en: "Demo account with sample data", es: "Cuenta demo con datos de ejemplo" };

/** Always shown while the demo account is logged in. `active` overrides the session (used by the tour). */
export function DemoBanner({ active }: { active?: boolean }) {
  const demo = useDemo();
  const { locale } = useI18n();
  const show = active ?? demo.active;
  const other = locale === "en" ? "es" : "en";

  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key="demo-banner"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="overflow-hidden bg-ochre text-[#1b1a17]"
          role="status"
          data-tour="demo-banner"
        >
          <p className="px-4 py-1.5 text-center text-xs font-semibold tracking-wide">
            {TEXT[locale]}
            <span className="font-normal opacity-75" lang={other}>
              {" "}
              / {TEXT[other]}
            </span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
