"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { FilterPanel, useFilters } from "@/components/search/FilterPanel";
import { InvestorsAbroad } from "@/components/platform/InvestorsAbroad";
import { StartupCard } from "@/components/platform/StartupCard";
import { useInvestors, useStartups } from "@/components/platform/useEntities";
import { Disclaimer } from "@/components/Trust";
import { useDemoStore } from "@/lib/demo-store";
import { startupSpecs } from "@/lib/filter-specs";
import { useI18n } from "@/lib/i18n";

const DiscoverMap = dynamic(() => import("@/components/platform/DiscoverMap"), { ssr: false, loading: () => <div className="h-[28rem] rounded-3xl bg-surface sm:h-[34rem]" /> });

function Discover() {
  const { t } = useI18n();
  const store = useDemoStore();
  const startups = useStartups();
  const investors = useInvestors();
  const params = useSearchParams();
  const pathname = usePathname();
  const view = params.get("view") === "map" ? "map" : "feed";
  const specs = useMemo(() => startupSpecs(t, startups), [t, startups]);
  const preserve = useMemo(() => ["view"], []);
  const { state, update, reset, results, activeCount } = useFilters("discover", startups, specs, preserve);
  const [panelOpen, setPanelOpen] = useState(false);
  const qs = (v: string) => {
    const p = new URLSearchParams(params.toString());
    p.set("view", v);
    return `${pathname}?${p.toString()}`;
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{t("platform.discoverTitle")}</h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">{t("search.results", { n: results.length, total: startups.length })}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-line bg-surface p-1 text-sm" role="tablist">
            {(["feed", "map"] as const).map((v) => (
              <Link key={v} href={qs(v)} scroll={false} role="tab" aria-selected={view === v} className={`rounded-full px-3.5 py-1.5 font-medium ${view === v ? "bg-ink text-paper" : "text-muted"}`}>
                {t(`platform.view.${v}`)}
              </Link>
            ))}
          </div>
          <button type="button" data-demo="filters-toggle" onClick={() => setPanelOpen((o) => !o)} className="rounded-full border border-line px-3 py-1.5 text-sm lg:hidden">
            {t("search.filters")} {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[17rem_1fr]">
        <FilterPanel specs={specs} state={state} update={update} reset={reset} className={`${panelOpen ? "block" : "hidden"} lg:block lg:self-start`} />
        <div>
          {view === "map" ? (
            <div className="grid gap-4 xl:grid-cols-[1fr_19rem]" data-demo="map-area">
              <DiscoverMap startups={results} />
              <InvestorsAbroad investors={investors} highlight={store.investorId} />
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line p-10 text-center text-muted">
              <p>{t("search.empty")}</p>
              <button type="button" onClick={reset} className="mt-3 text-sm underline underline-offset-2">{t("search.reset")}</button>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-demo="feed-results">
              {results.map((s) => (
                <li key={s.id}>
                  <StartupCard s={s} href={`/app/investor/startups/${s.id}`} />
                </li>
              ))}
            </ul>
          )}
          <Disclaimer className="mt-6" />
        </div>
      </div>
    </>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense>
      <Discover />
    </Suspense>
  );
}
