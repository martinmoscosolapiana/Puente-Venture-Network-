"use client";

import { motion, useReducedMotion } from "framer-motion";
import { DiasporaCard } from "@/components/app/DiasporaCard";
import { HeroMap } from "@/components/HeroMap";
import { Logo } from "@/components/Logo";
import { MapLegend } from "@/components/map/MapLegend";
import { StatBlock } from "@/components/StatBlock";
import { Topography } from "@/components/Topography";
import { useI18n } from "@/lib/i18n";
import type { Directory } from "@/types";

export function HomeScene() {
  const { t } = useI18n();
  return (
    <section className="relative h-full overflow-hidden">
      <Topography />
      <div className="relative mx-auto grid h-full max-w-6xl items-center gap-10 px-6 md:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="font-serif text-2xl text-muted">{t("home.title")}</p>
          <div className="mt-8">
            <StatBlock play size="xl" />
          </div>
        </div>
        <HeroMap className="mx-auto hidden w-full max-w-[380px] md:block" />
      </div>
    </section>
  );
}

/** The layer panel shown over the map in the tour (display only). */
export function TourMapPanel({ gap }: { gap: boolean }) {
  const { t } = useI18n();
  const rows: [string, string, boolean][] = [
    ["members", t("map.layerMembers"), true],
    ["lines", t("map.layerLines"), true],
    ["deals", t("map.layerDeals"), true],
    ["gap", t("map.layerGap"), gap],
  ];
  return (
    <aside className="absolute left-4 top-4 z-10 w-72 rounded-2xl border border-line bg-surface/95 p-4 shadow-lg backdrop-blur">
      <p className="text-lg font-semibold">{t("map.title")}</p>
      <ul className="mt-3 space-y-2 text-sm">
        {rows.map(([k, label, on]) => (
          <li key={k} className="flex items-center gap-2.5">
            <span
              data-tour={`layer-${k}`}
              className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${on ? "border-green bg-green" : "border-line bg-paper"}`}
            >
              {on && (
                <svg viewBox="0 0 16 16" className="h-3 w-3 text-paper" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M3.5 8.5l3 3 6-7" /></svg>
              )}
            </span>
            {label}
          </li>
        ))}
      </ul>
      <MapLegend gap={gap} />
    </aside>
  );
}

export function DiasporaScene({ directory }: { directory: Directory }) {
  const reduce = useReducedMotion();
  const mariana = directory.investors.find((d) => d.id === "mariana-pacheco")!;
  return (
    <section className="relative flex h-full items-center overflow-hidden">
      <Topography />
      <div className="relative mx-auto grid w-full max-w-5xl items-center gap-10 px-6 md:grid-cols-[1.2fr_1fr]">
        <svg viewBox="0 0 600 300" className="w-full" aria-hidden>
          <motion.path
            d="M80 70 Q300 -10 520 230"
            fill="none"
            stroke="var(--ochre)"
            strokeWidth="3"
            strokeDasharray="1 0"
            initial={reduce ? { opacity: 0 } : { pathLength: 0 }}
            animate={reduce ? { opacity: 1 } : { pathLength: 1 }}
            transition={{ duration: 2, delay: 0.4, ease: [0.4, 0, 0.2, 1] }}
          />
          <circle cx="80" cy="70" r="9" fill="var(--ochre)" />
          <text x="80" y="104" textAnchor="middle" fontSize="20" fill="var(--ink)">{mariana.city}</text>
          <circle cx="520" cy="230" r="9" fill="var(--clay)" />
          <text x="520" y="268" textAnchor="middle" fontSize="20" fill="var(--ink)">{mariana.homeCity}</text>
        </svg>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.6 }}>
          <DiasporaCard member={mariana} />
        </motion.div>
      </div>
    </section>
  );
}

export function EndScene() {
  const { t, locale } = useI18n();
  const other = locale === "en" ? "Un puente entre el talento y el capital." : "A bridge between talent and capital.";
  return (
    <section className="relative flex h-full items-center justify-center overflow-hidden bg-green text-paper">
      <div className="absolute inset-0 opacity-60 [--contour:var(--paper)]">
        <Topography />
      </div>
      <motion.div className="relative px-6 text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <Logo className="mx-auto h-14 w-14" />
        <h1 className="mt-6 text-5xl font-semibold sm:text-6xl">Puente Venture Network</h1>
        <p className="mt-4 font-serif text-2xl">{t("meta.tagline")}</p>
        <p className="mt-1 font-serif text-lg opacity-75">{other}</p>
        <p className="mt-10 text-sm tracking-wide opacity-90">{t("tour.builtBy")}</p>
        <p className="mt-2 text-xs opacity-70">{t("tour.endSamples")}</p>
      </motion.div>
    </section>
  );
}
