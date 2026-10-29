"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useGuidedTour } from "@/components/demo/GuidedTour";
import { useDemo } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";

const TEXT = {
  en: "Demo – all companies and people shown are fictional sample data.",
  es: "Demo – todas las empresas y personas que se muestran son datos ficticios de ejemplo.",
};

/**
 * Shown on every page while demo mode is on. `active` overrides the session (used by the
 * recorded tour at /tour, which has no controls).
 */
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
          className="relative z-50 overflow-hidden bg-maiz text-[#1b1a17]"
          role="status"
          data-tour="demo-banner"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-1.5 text-center text-xs">
            <p>
              <span className="font-semibold">{TEXT[locale]}</span>
              <span className="hidden opacity-75 md:inline" lang={other}> / {TEXT[other]}</span>
            </p>
            {active === undefined && <DemoControls />}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Reset, restart the tour, or leave demo mode. */
function DemoControls() {
  const { t } = useI18n();
  const demo = useDemo();
  const store = useDemoStore();
  const tour = useGuidedTour();
  const router = useRouter();
  const btn = "rounded-full border border-[#1b1a17]/30 px-2.5 py-0.5 font-semibold hover:bg-[#1b1a17]/10";
  return (
    <span className="flex gap-1.5">
      <button type="button" className={btn} onClick={() => store.reset()}>{t("demo.reset")}</button>
      <button type="button" className={btn} onClick={() => tour.start(0)}>{t("demo.tour")}</button>
      <button
        type="button"
        className={btn}
        onClick={() => {
          tour.stop();
          store.reset();
          demo.end();
          router.push("/");
        }}
      >
        {t("demo.exit")}
      </button>
    </span>
  );
}
