"use client";

import { Suspense, useMemo } from "react";
import { DirectorySearch } from "@/components/search/DirectorySearch";
import { IncubatorCard } from "@/components/search/ProfileCards";
import { FORMATS, SECTORS, STAGES } from "@/lib/data";
import { useDirectory } from "@/lib/directory";
import { optionsFrom, type FilterSpec } from "@/lib/filters";
import { useI18n } from "@/lib/i18n";
import type { IncubatorMemberView } from "@/types";

const equityBucket = (pct: number) => (pct === 0 ? "none" : pct <= 5 ? "lte5" : "gt5");

function daysUntil(date: string | null) {
  if (!date) return null;
  return (new Date(`${date}T00:00:00Z`).getTime() - Date.now()) / 86_400_000;
}

function IncubatorSearch() {
  const { t } = useI18n();
  const { members } = useDirectory();
  const items = useMemo(() => members?.incubators ?? [], [members]);
  const opts = (key: string, values: readonly string[]) => values.map((v) => ({ value: v, label: t(`${key}.${v}`) }));

  const specs = useMemo<FilterSpec<IncubatorMemberView>[]>(
    () => [
      { key: "city", kind: "multi", label: "search.f.city", options: optionsFrom(items, (p) => p.city), get: (p) => p.city },
      { key: "sector", kind: "multi", label: "search.f.sectorFocus", options: opts("sectors", SECTORS), get: (p) => p.sectorFocus },
      { key: "stage", kind: "multi", label: "search.f.stageFocus", options: opts("stages", STAGES), get: (p) => p.stageFocus },
      { key: "format", kind: "multi", label: "search.f.format", options: opts("formats", FORMATS), get: (p) => p.format },
      { key: "equity", kind: "multi", label: "search.f.equity", options: opts("equityBuckets", ["none", "lte5", "gt5"]), get: (p) => equityBucket(p.equityPct) },
      { key: "funding", kind: "tri", label: "search.f.fundingOffered", get: (p) => !!p.fundingUSD },
      {
        key: "deadline",
        kind: "select",
        label: "search.f.deadline",
        options: [
          { value: "30", label: t("search.within", { n: 30 }) },
          { value: "90", label: t("search.within", { n: 90 }) },
        ],
        test: (p, v) => {
          const d = daysUntil(p.nextDeadline);
          return d != null && d >= 0 && d <= Number(v);
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, t],
  );

  return <DirectorySearch kind="incubators" title={t("search.incubatorsTitle")} items={items} specs={specs} renderItem={(p) => <IncubatorCard p={p} />} />;
}

export default function Page() {
  return (
    <Suspense>
      <IncubatorSearch />
    </Suspense>
  );
}
