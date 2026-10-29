"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Disclaimer } from "@/components/Trust";
import { useDemo } from "@/lib/demo";
import type { FilterSpec } from "@/lib/filters";
import { useI18n } from "@/lib/i18n";
import { FilterPanel, useFilters } from "./FilterPanel";

/** A filtered member search page. Rendered only for logged-in members (the demo, for now). */
interface Props<T> {
  /** Used for the storage key: "startups", "investors" or "incubators". */
  kind: string;
  title: string;
  items: T[];
  specs: FilterSpec<T>[];
  renderItem: (item: T) => React.ReactNode;
}

export function DirectorySearch<T>({ kind, title, items, specs, renderItem }: Props<T>) {
  const { t } = useI18n();
  const demo = useDemo();
  const pathname = usePathname();
  const [panelOpen, setPanelOpen] = useState(false);
  const { state, update, reset, results, activeCount } = useFilters(kind, items, specs);

  if (!demo.active) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-semibold">{t("search.membersOnlyTitle")}</h1>
        <p className="mt-3 text-muted">{t("search.membersOnlyBody")}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/demo" className="rounded-full bg-ink px-5 py-2.5 font-medium text-paper">{t("nav.viewApp")}</Link>
          <Link href="/apply" className="rounded-full border border-ink/20 px-5 py-2.5 font-medium">{t("common.apply")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">{t("search.results", { n: results.length, total: items.length })}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigator.clipboard?.writeText(window.location.href)} className="rounded-full border border-line px-3 py-1.5 text-xs">
            {t("search.copyLink")}
          </button>
          <button type="button" onClick={() => setPanelOpen((o) => !o)} className="rounded-full border border-line px-3 py-1.5 text-xs lg:hidden">
            {t("search.filters")} {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_1fr]" key={pathname}>
        <FilterPanel specs={specs} state={state} update={update} reset={reset} className={`${panelOpen ? "block" : "hidden"} lg:block lg:self-start`} />
        <div>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">
              <p>{t("search.empty")}</p>
              <button type="button" onClick={reset} className="mt-3 text-sm underline underline-offset-2">{t("search.reset")}</button>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">{results.map((x, i) => <li key={i}>{renderItem(x)}</li>)}</ul>
          )}
          <Disclaimer className="mt-6" />
        </div>
      </div>
    </div>
  );
}
