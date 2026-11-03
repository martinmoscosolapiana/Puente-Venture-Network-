"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemo } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";
import { useI18n } from "@/lib/i18n";

export const DEMO_BANNER_TEXT = {
  en: "Demo – all companies and people shown are fictional sample data.",
  es: "Demo – todas las empresas y personas que se muestran son datos ficticios de ejemplo.",
};

/**
 * Shown on every page, because public pages also display fictional sample members.
 * The Reset / Tour / Exit controls appear only while demo mode is on. `active` overrides
 * this (used by the recorded tour at /tour, which has no controls).
 */
export function DemoBanner({ active }: { active?: boolean }) {
  const demo = useDemo();
  const { locale } = useI18n();
  const show = active ?? true;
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
              <span className="font-semibold">{DEMO_BANNER_TEXT[locale]}</span>
              <span className="hidden opacity-75 md:inline" lang={other}> / {DEMO_BANNER_TEXT[other]}</span>
            </p>
            {active === undefined && demo.active && <DemoControls />}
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
  const router = useRouter();
  const btn = "rounded-full border border-[#1b1a17]/30 px-2.5 py-0.5 font-semibold hover:bg-[#1b1a17]/10";
  return (
    <span className="flex gap-1.5">
      <button type="button" className={btn} onClick={() => store.reset()}>{t("demo.reset")}</button>
      <Link href="/tour" className={btn}>{t("demo.tour")}</Link>
      <button
        type="button"
        className={btn}
        onClick={() => {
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
