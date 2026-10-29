"use client";

import { Suspense, useMemo } from "react";
import { DirectorySearch } from "@/components/search/DirectorySearch";
import { StartupCard } from "@/components/search/ProfileCards";
import { BUSINESS_MODELS, FUNDING_SOURCES, MARKETS, REVENUE_BANDS, SECTORS, STAGES } from "@/lib/data";
import { useDirectory } from "@/lib/directory";
import { optionsFrom, type FilterSpec } from "@/lib/filters";
import { useI18n } from "@/lib/i18n";
import { isVerificationCurrent } from "@/lib/vetting";
import type { StartupMemberView } from "@/types";

function StartupSearch() {
  const { t } = useI18n();
  const { members } = useDirectory();
  const items = useMemo(() => members?.startups ?? [], [members]);
  const opts = (key: string, values: readonly string[]) => values.map((v) => ({ value: v, label: t(`${key}.${v}`) }));

  const specs = useMemo<FilterSpec<StartupMemberView>[]>(
    () => [
      { key: "fresh", kind: "check", label: "search.f.fresh", defaultOn: true, test: (s) => isVerificationCurrent(s.verifiedAt) },
      { key: "city", kind: "multi", label: "search.f.city", options: optionsFrom(items, (s) => s.city, (c) => `${c} (${items.find((s) => s.city === c)?.department})`), get: (s) => s.city },
      { key: "sector", kind: "multi", label: "search.f.sector", options: opts("sectors", SECTORS), get: (s) => s.sector },
      { key: "stage", kind: "multi", label: "search.f.stage", options: opts("stages", STAGES), get: (s) => s.stage },
      { key: "model", kind: "multi", label: "search.f.model", options: opts("businessModels", BUSINESS_MODELS), get: (s) => s.businessModel },
      { key: "markets", kind: "multi", label: "search.f.markets", options: opts("markets", MARKETS), get: (s) => s.focusMarkets },
      { key: "raising", kind: "tri", label: "search.f.raising", get: (s) => s.raising },
      { key: "round", kind: "range", label: "search.f.round", min: 0, max: 5_000_000, step: 50_000, money: true, get: (s) => s.members.roundSizeUSD },
      { key: "revenue", kind: "multi", label: "search.f.revenue", options: opts("revenueBands", REVENUE_BANDS), get: (s) => s.members.revenueBand },
      { key: "team", kind: "range", label: "search.f.team", min: 1, max: 100, step: 1, get: (s) => s.teamSize },
      { key: "founded", kind: "range", label: "search.f.founded", min: 2010, max: 2026, step: 1, get: (s) => s.founded },
      { key: "from", kind: "multi", label: "search.f.from", options: opts("fundingSources", FUNDING_SOURCES), get: (s) => s.members.fundingFrom },
      { key: "alumni", kind: "tri", label: "search.f.alumni", get: (s) => s.acceleratorAlumni.length > 0 },
      { key: "programme", kind: "multi", label: "search.f.programme", options: optionsFrom(items, (s) => s.acceleratorAlumni), get: (s) => s.acceleratorAlumni },
      { key: "women", kind: "tri", label: "search.f.women", get: (s) => s.members.womenLed },
      { key: "diaspora", kind: "tri", label: "search.f.diaspora", get: (s) => s.members.founders.some((f) => f.diaspora) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, t],
  );

  return <DirectorySearch kind="startups" title={t("search.startupsTitle")} items={items} specs={specs} renderItem={(s) => <StartupCard s={s} />} />;
}

export default function Page() {
  return (
    <Suspense>
      <StartupSearch />
    </Suspense>
  );
}
