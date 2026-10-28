"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { HEADLINE_STAT } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

function CountUp({ to, decimals = 0, play, delay = 0 }: { to: number; decimals?: number; play: boolean; delay?: number }) {
  const { locale } = useI18n();
  const reduce = useReducedMotion();
  // Always start at 0 so the server and client render the same text; reduced motion jumps straight to `to`.
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!play) return;
    if (reduce) return setValue(to);
    const controls = animate(0, to, { duration: 1.6, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: setValue });
    return () => controls.stop();
  }, [play, to, delay, reduce]);

  return <>{value.toLocaleString(locale === "es" ? "es-CO" : "en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}%</>;
}

/** "30% of startups. 6.2% of the capital." Counts up once when it scrolls into view (or when `play` is set). */
export function StatBlock({ play, size = "lg" }: { play?: boolean; size?: "lg" | "xl" }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const run = play ?? inView;
  const big = size === "xl" ? "text-6xl sm:text-8xl" : "text-5xl sm:text-7xl";

  return (
    <div ref={ref} data-tour="stat">
      <p className="text-sm font-medium uppercase tracking-widest text-muted">{t("home.statLead")}</p>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 sm:gap-10">
        <div>
          <p className={`font-serif font-semibold leading-none text-green ${big}`}>
            <CountUp to={HEADLINE_STAT.startupsShare} play={run} />
          </p>
          <p className="mt-2 text-lg">{t("home.statStartups")}</p>
        </div>
        <div>
          <p className={`font-serif font-semibold leading-none text-clay ${big}`}>
            <CountUp to={HEADLINE_STAT.capitalShare} decimals={1} play={run} delay={0.5} />
          </p>
          <p className="mt-2 text-lg">
            <span className="text-muted">{t("home.statBut")} </span>
            {t("home.statCapital")}
          </p>
        </div>
      </div>
      <p className="mt-6 text-xs text-muted">
        {t("home.statSource")}{" "}
        <a href={HEADLINE_STAT.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
          {t("home.statSourceLink")}
        </a>
      </p>
    </div>
  );
}
