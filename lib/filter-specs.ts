import { toUSD } from "./config";
import { BUSINESS_MODELS, FUNDING_SOURCES, INVESTOR_KINDS, MARKETS, REVENUE_BANDS, SECTORS, STAGES } from "./data";
import { optionsFrom, type FilterSpec } from "./filters";
import { isVerificationCurrent } from "./vetting";
import type { IncubatorMemberView, InvestorMemberView, StartupMemberView } from "@/types";

/*
 * The filter sets for each search, shared by the member directory and the App view.
 * `t` translates option labels.
 */

type T = (key: string, vars?: Record<string, string | number>) => string;
const opts = (t: T, key: string, values: readonly string[]) => values.map((v) => ({ value: v, label: t(`${key}.${v}`) }));

export function startupSpecs(t: T, items: StartupMemberView[]): FilterSpec<StartupMemberView>[] {
  return [
    { key: "fresh", kind: "check", label: "search.f.fresh", defaultOn: true, test: (s) => isVerificationCurrent(s.verifiedAt) },
    { key: "city", kind: "multi", label: "search.f.city", options: optionsFrom(items, (s) => s.city, (c) => `${c} (${items.find((s) => s.city === c)?.department})`), get: (s) => s.city },
    { key: "sector", kind: "multi", label: "search.f.sector", options: opts(t, "sectors", SECTORS), get: (s) => s.sector },
    { key: "stage", kind: "multi", label: "search.f.stage", options: opts(t, "stages", STAGES), get: (s) => s.stage },
    { key: "raising", kind: "tri", label: "search.f.raising", get: (s) => s.raising },
    { key: "round", kind: "range", label: "search.f.round", min: 0, max: 10_000_000, step: 50_000, money: true, get: (s) => s.members.roundSizeUSD },
    { key: "revenue", kind: "multi", label: "search.f.revenue", options: opts(t, "revenueBands", REVENUE_BANDS), get: (s) => s.members.revenueBand },
    { key: "from", kind: "multi", label: "search.f.from", options: opts(t, "fundingSources", FUNDING_SOURCES), get: (s) => s.members.fundingFrom },
    { key: "model", kind: "multi", label: "search.f.model", options: opts(t, "businessModels", BUSINESS_MODELS), get: (s) => s.businessModel },
    { key: "markets", kind: "multi", label: "search.f.markets", options: opts(t, "markets", MARKETS), get: (s) => s.focusMarkets },
    { key: "team", kind: "range", label: "search.f.team", min: 1, max: 100, step: 1, get: (s) => s.teamSize },
    { key: "founded", kind: "range", label: "search.f.founded", min: 2010, max: 2026, step: 1, get: (s) => s.founded },
    { key: "alumni", kind: "tri", label: "search.f.alumni", get: (s) => s.acceleratorAlumni.length > 0 },
    { key: "programme", kind: "multi", label: "search.f.programme", options: optionsFrom(items, (s) => s.acceleratorAlumni), get: (s) => s.acceleratorAlumni },
    { key: "women", kind: "tri", label: "search.f.women", get: (s) => s.members.womenLed },
    { key: "diaspora", kind: "tri", label: "search.f.diaspora", get: (s) => s.members.founders.some((f) => f.diaspora) },
  ];
}

/** Average cheque in USD: the midpoint of the stated range, at the fixed rate in lib/config.ts. */
export const avgChequeUSD = (i: InvestorMemberView) => {
  const c = i.members.cheque;
  return c ? toUSD((c.min + c.max) / 2, c.currency) : null;
};

export function investorSpecs(t: T, items: InvestorMemberView[]): FilterSpec<InvestorMemberView>[] {
  return [
    { key: "kind", kind: "multi", label: "search.f.kind", options: opts(t, "investorKinds", INVESTOR_KINDS), get: (i) => i.kind },
    { key: "invests", kind: "tri", label: "search.f.invests", get: (i) => i.invests },
    { key: "mentors", kind: "tri", label: "search.f.mentors", get: (i) => i.mentors },
    { key: "cheque", kind: "range", label: "search.f.cheque", min: 0, max: 2_000_000, step: 5_000, money: true, get: avgChequeUSD },
    { key: "stage", kind: "multi", label: "search.f.stage", options: opts(t, "stages", STAGES), get: (i) => i.stages },
    { key: "sector", kind: "multi", label: "search.f.sector", options: opts(t, "sectors", SECTORS), get: (i) => i.sectors },
    { key: "markets", kind: "multi", label: "search.f.markets", options: opts(t, "markets", MARKETS), get: (i) => i.focusMarkets },
    { key: "location", kind: "multi", label: "search.f.location", options: optionsFrom(items, (i) => `${i.city}, ${i.country}`), get: (i) => `${i.city}, ${i.country}` },
    { key: "leadFollow", kind: "multi", label: "search.f.leadFollow", options: opts(t, "leadFollow", ["lead", "follow", "both"]), get: (i) => (i.members.leadFollow === "both" ? ["lead", "follow", "both"] : i.members.leadFollow) },
    { key: "active", kind: "tri", label: "search.f.currentlyInvesting", get: (i) => i.members.currentlyInvesting },
    { key: "diaspora", kind: "tri", label: "search.f.diasporaInvestor", get: (i) => i.diaspora },
    { key: "areas", kind: "multi", label: "search.f.areas", options: optionsFrom(items, (i) => i.mentoringAreas), get: (i) => i.mentoringAreas },
    { key: "lang", kind: "multi", label: "search.f.languages", options: optionsFrom(items, (i) => i.languages, (l) => t(`languages.${l}`)), get: (i) => i.languages },
  ];
}

const equityBucket = (pct: number) => (pct === 0 ? "none" : pct <= 5 ? "lte5" : "gt5");
const daysUntil = (date: string | null) => (date ? (new Date(`${date}T00:00:00Z`).getTime() - Date.now()) / 86_400_000 : null);

export function incubatorSpecs(t: T, items: IncubatorMemberView[]): FilterSpec<IncubatorMemberView>[] {
  return [
    { key: "city", kind: "multi", label: "search.f.city", options: optionsFrom(items, (p) => p.city), get: (p) => p.city },
    { key: "sector", kind: "multi", label: "search.f.sectorFocus", options: opts(t, "sectors", SECTORS), get: (p) => p.sectorFocus },
    { key: "stage", kind: "multi", label: "search.f.stageFocus", options: opts(t, "stages", STAGES), get: (p) => p.stageFocus },
    { key: "format", kind: "multi", label: "search.f.format", options: opts(t, "formats", ["remote", "in_person", "hybrid"]), get: (p) => p.format },
    { key: "equity", kind: "multi", label: "search.f.equity", options: opts(t, "equityBuckets", ["none", "lte5", "gt5"]), get: (p) => equityBucket(p.equityPct) },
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
  ];
}
