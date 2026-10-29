"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import type { InvestorPublic } from "@/types";
import { DemoProfileTag, InvestorAvatar } from "./InvestorCard";

/** Rough equirectangular position on a 400×220 sketch of the Americas and Europe. */
const pos = (lng: number, lat: number): [number, number] => [((lng + 130) / 145) * 400, ((60 - lat) / 70) * 220];
const COLOMBIA = pos(-74.3, 4.6);

/** Where investors abroad are based. (Diaspora members' own coordinates are their home city in Colombia.) */
const ABROAD: Record<string, [number, number]> = {
  London: [-0.13, 51.51],
  Madrid: [-3.7, 40.42],
  Miami: [-80.19, 25.76],
  Toronto: [-79.38, 43.65],
  "Ciudad de México": [-99.13, 19.43],
  "Menlo Park, CA": [-122.18, 37.45],
};
const where = (inv: InvestorPublic) => pos(...(ABROAD[inv.city] ?? [inv.lng, inv.lat]));

/**
 * Investors based outside Colombia can't be pinned on the Colombia map, so they appear here,
 * each with an arc to Colombia. `highlight` is the demo user's own firm. On the public website
 * `onSelect` replaces the links into the app.
 */
export function InvestorsAbroad({ investors, highlight, onSelect }: { investors: InvestorPublic[]; highlight?: string; onSelect?: (inv: InvestorPublic) => void }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const abroad = investors.filter((i) => i.country !== "Colombia");

  return (
    <section className="rounded-3xl border border-line bg-surface p-4" data-demo="abroad">
      <h2 className="font-semibold">{t("platform.abroadTitle")}</h2>
      <p className="text-xs text-muted">{t("platform.abroadLede")}</p>
      <svg viewBox="0 0 400 220" className="mt-3 w-full rounded-2xl bg-paper" role="img" aria-label={t("platform.abroadTitle")}>
        <circle cx={COLOMBIA[0]} cy={COLOMBIA[1]} r="7" fill="var(--maiz)" />
        <text x={COLOMBIA[0] + 10} y={COLOMBIA[1] + 4} fontSize="11" fill="var(--ink)" fontWeight="600">Colombia</text>
        {abroad.map((inv, i) => {
          const [x, y] = where(inv);
          const mid: [number, number] = [(x + COLOMBIA[0]) / 2, Math.min(y, COLOMBIA[1]) - 40];
          const hot = inv.id === highlight;
          return (
            <g key={inv.id}>
              <motion.path
                d={`M${x},${y} Q${mid[0]},${mid[1]} ${COLOMBIA[0]},${COLOMBIA[1]}`}
                fill="none"
                stroke={hot ? "var(--caribe)" : "var(--clay)"}
                strokeWidth={hot ? 3 : 1.5}
                strokeLinecap="round"
                opacity={hot ? 1 : 0.55}
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, delay: 0.2 + i * 0.15 }}
              />
              <circle cx={x} cy={y} r={hot ? 6 : 4} fill={hot ? "var(--caribe)" : "var(--clay)"} />
              {hot && !reduce && (
                <motion.circle cx={x} cy={y} r="6" fill="none" stroke="var(--caribe)" strokeWidth="2" animate={{ r: [6, 16], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
              )}
            </g>
          );
        })}
      </svg>
      <ul className="mt-3 space-y-2">
        {abroad.map((inv) => (
          <li key={inv.id}>
            <Row
              inv={inv}
              onSelect={onSelect}
              className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors hover:bg-paper ${inv.id === highlight ? "border-caribe" : "border-line"}`}
            >
              <InvestorAvatar inv={inv} size={32} />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block font-medium leading-tight">{inv.name}</span>
                <span className="block truncate text-xs text-muted">
                  {inv.city}
                  {inv.demoProfile ? "" : `, ${inv.country}`} → {inv.homeCity ?? "Colombia"}
                </span>
                {inv.demoProfile && <DemoProfileTag className="mt-1" />}
              </span>
            </Row>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Row({ inv, onSelect, className, children }: { inv: InvestorPublic; onSelect?: (inv: InvestorPublic) => void; className: string; children: React.ReactNode }) {
  return onSelect ? (
    <button type="button" onClick={() => onSelect(inv)} className={className}>
      {children}
    </button>
  ) : (
    <Link href={`/app/startup/investors/${inv.id}`} className={className}>
      {children}
    </Link>
  );
}
