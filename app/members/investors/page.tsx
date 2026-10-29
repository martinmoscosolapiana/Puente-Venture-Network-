"use client";

import { Suspense, useMemo } from "react";
import { DirectorySearch } from "@/components/search/DirectorySearch";
import { InvestorCard } from "@/components/search/ProfileCards";
import { toUSD } from "@/lib/config";
import { INVESTOR_KINDS, MARKETS, SECTORS, STAGES } from "@/lib/data";
import { useDirectory } from "@/lib/directory";
import { optionsFrom, type FilterSpec } from "@/lib/filters";
import { useI18n } from "@/lib/i18n";
import type { InvestorMemberView } from "@/types";

/** Average cheque in USD: the midpoint of the stated range, converted at the fixed rate in lib/config.ts. */
const avgChequeUSD = (i: InvestorMemberView) => {
  const c = i.members.cheque;
  return c ? toUSD((c.min + c.max) / 2, c.currency) : null;
};

function InvestorSearch() {
  const { t } = useI18n();
  const { members } = useDirectory();
  const items = useMemo(() => members?.investors ?? [], [members]);
  const opts = (key: string, values: readonly string[]) => values.map((v) => ({ value: v, label: t(`${key}.${v}`) }));

  const specs = useMemo<FilterSpec<InvestorMemberView>[]>(
    () => [
      { key: "kind", kind: "multi", label: "search.f.kind", options: opts("investorKinds", INVESTOR_KINDS), get: (i) => i.kind },
      { key: "invests", kind: "tri", label: "search.f.invests", get: (i) => i.invests },
      { key: "mentors", kind: "tri", label: "search.f.mentors", get: (i) => i.mentors },
      { key: "cheque", kind: "range", label: "search.f.cheque", min: 0, max: 1_000_000, step: 5_000, money: true, get: avgChequeUSD },
      { key: "stage", kind: "multi", label: "search.f.stage", options: opts("stages", STAGES), get: (i) => i.stages },
      { key: "sector", kind: "multi", label: "search.f.sector", options: opts("sectors", SECTORS), get: (i) => i.sectors },
      { key: "markets", kind: "multi", label: "search.f.markets", options: opts("markets", MARKETS), get: (i) => i.focusMarkets },
      { key: "location", kind: "multi", label: "search.f.location", options: optionsFrom(items, (i) => `${i.city}, ${i.country}`), get: (i) => `${i.city}, ${i.country}` },
      { key: "leadFollow", kind: "multi", label: "search.f.leadFollow", options: opts("leadFollow", ["lead", "follow", "both"]), get: (i) => (i.members.leadFollow === "both" ? ["lead", "follow", "both"] : i.members.leadFollow) },
      { key: "active", kind: "tri", label: "search.f.currentlyInvesting", get: (i) => i.members.currentlyInvesting },
      { key: "diaspora", kind: "tri", label: "search.f.diasporaInvestor", get: (i) => i.diaspora },
      { key: "areas", kind: "multi", label: "search.f.areas", options: optionsFrom(items, (i) => i.mentoringAreas), get: (i) => i.mentoringAreas },
      { key: "lang", kind: "multi", label: "search.f.languages", options: optionsFrom(items, (i) => i.languages, (l) => t(`languages.${l}`)), get: (i) => i.languages },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, t],
  );

  return <DirectorySearch kind="investors" title={t("search.investorsTitle")} items={items} specs={specs} renderItem={(i) => <InvestorCard i={i} />} />;
}

export default function Page() {
  return (
    <Suspense>
      <InvestorSearch />
    </Suspense>
  );
}
