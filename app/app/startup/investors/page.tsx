"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { InvestorCard } from "@/components/platform/InvestorCard";
import { useInvestors, useStartup } from "@/components/platform/useEntities";
import { FilterPanel, useFilters } from "@/components/search/FilterPanel";
import { Disclaimer } from "@/components/Trust";
import { useDemoStore } from "@/lib/demo-store";
import { investorSpecs } from "@/lib/filter-specs";
import { useI18n } from "@/lib/i18n";
import { scoreForStartup } from "@/lib/matching";
import { demoAccelerators } from "@/lib/sample-data";

function FindInvestors() {
  const { t, pick } = useI18n();
  const store = useDemoStore();
  const me = useStartup(store.startupId)!;
  const investors = useInvestors();
  const specs = useMemo(() => investorSpecs(t, investors), [t, investors]);
  const { state, update, reset, results, activeCount } = useFilters("find-investors", investors, specs);
  const [panelOpen, setPanelOpen] = useState(false);

  // Rank by fit with the demo founder's startup; the a16z demo profile gets no score.
  const ranked = useMemo(
    () =>
      results
        .map((inv) => ({ inv, fit: inv.demoProfile ? 0 : scoreForStartup(me, inv).score }))
        .sort((a, b) => Number(!!a.inv.demoProfile) - Number(!!b.inv.demoProfile) || b.fit - a.fit),
    [results, me],
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{t("platform.findTitle")}</h1>
          <p className="mt-1 text-sm text-muted">{t("platform.findLede", { company: me.name })}</p>
        </div>
        <button type="button" onClick={() => setPanelOpen((o) => !o)} className="rounded-full border border-line px-3 py-1.5 text-sm lg:hidden">
          {t("search.filters")} {activeCount > 0 && `(${activeCount})`}
        </button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[17rem_1fr]">
        <FilterPanel specs={specs} state={state} update={update} reset={reset} className={`${panelOpen ? "block" : "hidden"} lg:block lg:self-start`} />
        <div>
          <p className="mb-3 text-xs text-muted">{t("platform.fitNote")}</p>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-demo="investor-list">
            {ranked.map(({ inv, fit }) => (
              <li key={inv.id}>
                <InvestorCard inv={inv} href={`/app/startup/investors/${inv.id}`} fit={fit} />
              </li>
            ))}
          </ul>
          {ranked.length === 0 && <p className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">{t("search.empty")}</p>}

          <section className="mt-8">
            <h2 className="text-lg font-semibold">{t("platform.accelerators")}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {demoAccelerators.map((p) => (
                <li key={p.id} className="rounded-2xl border border-line bg-surface p-4">
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-xs text-muted">{t(`programmeTypes.${p.programmeType}`)} · {p.city} · {p.equityPct}% equity</p>
                  <p className="mt-2 text-sm">{pick(p.outcomeStat)}</p>
                </li>
              ))}
            </ul>
            <Link href="/members/incubators" className="mt-3 inline-block text-sm underline underline-offset-2">{t("platform.allPrograms")}</Link>
          </section>
          <Disclaimer className="mt-6" />
        </div>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <Suspense>
      <FindInvestors />
    </Suspense>
  );
}
