import { NextResponse } from "next/server";
import { readMembers } from "@/lib/server/store";
import { isAdmin } from "@/lib/server/session";
import type { MemberType } from "@/types";

const csv = (v: unknown) => {
  const s = v == null ? "" : Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/*
 * Approved members as CSV: public and members-only fields only.
 * Contact details, consent records and all vetting data are excluded.
 */
const COLUMNS: Record<MemberType, [string, (m: Record<string, unknown>) => unknown][]> = {
  startup: [
    ["id", (m) => m.id], ["name", (m) => m.name], ["website", (m) => m.website], ["city", (m) => m.city], ["department", (m) => m.department],
    ["sector", (m) => m.sector], ["business_model", (m) => m.businessModel], ["stage", (m) => m.stage], ["focus_markets", (m) => m.focusMarkets],
    ["team_size", (m) => m.teamSize], ["founded", (m) => m.founded], ["raising", (m) => m.raising], ["accelerator_alumni", (m) => m.acceleratorAlumni],
    ["revenue_band", (m) => (m.members as Record<string, unknown>).revenueBand],
    ["team_in_colombia_pct", (m) => (m.members as Record<string, unknown>).teamInColombiaPct],
    ["funding_from", (m) => (m.members as Record<string, unknown>).fundingFrom],
    ["round_size_usd", (m) => (m.members as Record<string, unknown>).roundSizeUSD],
    ["women_led", (m) => (m.members as Record<string, unknown>).womenLed],
    ["verified_at", (m) => m.verifiedAt],
  ],
  investor: [
    ["id", (m) => m.id], ["name", (m) => m.name], ["organisation", (m) => m.organisation], ["kind", (m) => m.kind], ["invests", (m) => m.invests],
    ["mentors", (m) => m.mentors], ["diaspora", (m) => m.diaspora], ["city", (m) => m.city], ["country", (m) => m.country],
    ["stages", (m) => m.stages], ["sectors", (m) => m.sectors], ["focus_markets", (m) => m.focusMarkets],
    ["cheque", (m) => (m.members as Record<string, unknown>).cheque],
    ["lead_follow", (m) => (m.members as Record<string, unknown>).leadFollow],
    ["mentoring_areas", (m) => m.mentoringAreas], ["languages", (m) => m.languages], ["verified_at", (m) => m.verifiedAt],
  ],
  incubator: [
    ["id", (m) => m.id], ["name", (m) => m.name], ["website", (m) => m.website], ["city", (m) => m.city], ["type", (m) => m.programmeType],
    ["sector_focus", (m) => m.sectorFocus], ["stage_focus", (m) => m.stageFocus], ["format", (m) => m.format], ["equity_pct", (m) => m.equityPct],
    ["funding_usd", (m) => m.fundingUSD], ["cost_to_founders_usd", (m) => m.costToFoundersUSD], ["cohorts_completed", (m) => m.cohortsCompleted],
    ["next_deadline", (m) => m.nextDeadline], ["verified_at", (m) => m.verifiedAt],
  ],
};

export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const type = (new URL(req.url).searchParams.get("type") ?? "startup") as MemberType;
  if (!(type in COLUMNS)) return NextResponse.json({ error: "bad_type" }, { status: 400 });

  const m = await readMembers();
  const rows = ({ startup: m.startups, investor: m.investors, incubator: m.incubators }[type] as unknown as Record<string, unknown>[]).filter(
    (r) => r.verifiedAt && !r.closed,
  );
  const cols = COLUMNS[type];
  const body = [cols.map(([h]) => h).join(","), ...rows.map((r) => cols.map(([, get]) => csv(get(r))).join(","))].join("\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="puente-${type}s-approved.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
