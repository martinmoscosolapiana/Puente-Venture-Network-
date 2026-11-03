"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { SampleTag } from "@/components/SampleTag";
import { Disclaimer, VerifiedBadge } from "@/components/Trust";
import { DEMO_INVESTOR_ID } from "@/lib/demo";
import { compactUSD } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { coverageRegions, startupsForInvestor } from "@/lib/matching";
import type { Directory } from "@/types";
import { MiniMap } from "./MiniMap";
import { ReasonList } from "./Reason";

/** The other side of the network: the demo fund sees startups outside its usual regions. `asideFirst` (the tour) puts the aside first on phones and keeps it from sticking. */
export function InvestorView({ directory, lit = true, asideExtra, asideFirst }: { directory: Directory; lit?: boolean; asideExtra?: React.ReactNode; asideFirst?: boolean }) {
  const { t, pick, locale } = useI18n();
  const inv = directory.investors.find((i) => i.id === DEMO_INVESTOR_ID)!;
  const list = useMemo(() => startupsForInvestor(inv, directory.startups), [inv, directory]);
  const outside = list.filter((x) => x.outside);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold">{t("app.investorTitle")}</h2>
          <SampleTag />
        </div>
        <p className="mt-1 text-muted">
          {t("app.investorLede", { name: inv.name, regions: coverageRegions(inv).map((r) => t(`regions.${r}`)).join(" & ") })}
        </p>
        <p className="mt-6 text-xs font-medium uppercase tracking-wider text-clay">{t("app.investorOutside")}</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {outside.map(({ startup: s, reasons }, i) => (
            <motion.li
              key={s.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="rounded-2xl border border-line bg-surface p-4"
              data-tour={`discover-${s.id}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-muted">
                    {t(`sectors.${s.sector}`)} · {t(`stages.${s.stage}`)} · {s.city}
                  </p>
                </div>
                <SampleTag />
              </div>
              <VerifiedBadge verifiedAt={s.verifiedAt} className="mt-2" />
              <p className="mt-2 text-sm">{pick(s.description)}</p>
              <p className="mt-2 text-xs text-muted">{pick(s.traction)}</p>
              {s.raising && s.members.roundSizeUSD && (
                <p className="mt-1 text-xs font-medium text-green">{t("app.raisingRound", { amount: compactUSD(s.members.roundSizeUSD, locale) })}</p>
              )}
              <div className="mt-3 border-t border-line pt-3">
                <ReasonList reasons={reasons} />
              </div>
              <Disclaimer className="mt-3" />
            </motion.li>
          ))}
        </ul>
      </div>
      <aside className={asideFirst ? "order-first lg:order-none" : "lg:sticky lg:top-20 lg:self-start"}>
        <div className="rounded-2xl border border-line bg-surface p-4" data-tour="mini-map">
          <div className="mx-auto aspect-[497/676] max-w-[16rem]">
            <MiniMap
              lit={lit}
              home={{ lng: inv.lng, lat: inv.lat }}
              points={list.map(({ startup: s, outside: o }) => ({ id: s.id, lng: s.lng, lat: s.lat, label: s.name, highlight: o }))}
            />
          </div>
          <ul className="mt-3 space-y-1 text-xs">
            <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-green" />{inv.name}</li>
            <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-clay" />{t("app.investorOutsideShort")}</li>
            <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-muted opacity-50" />{t("app.investorInside")}</li>
          </ul>
        </div>
        {asideExtra}
      </aside>
    </div>
  );
}
