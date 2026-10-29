import { NextResponse } from "next/server";
import { readApplications, readMembers, writeApplications, writeMembers } from "@/lib/server/store";
import { isAdmin } from "@/lib/server/session";
import { decide } from "@/lib/vetting";
import type { ApplicationStatus, Vetting } from "@/types";

const STATUSES: ApplicationStatus[] = ["new", "in_review", "call_booked", "approved", "rejected", "paused", "reverify_due"];

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await ctx.params;
  const app = (await readApplications()).find((a) => a.id === id);
  return app ? NextResponse.json(app) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

/** Saves the review. The admission rule is recomputed here, so the stored decision matches the scores. */
export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = await ctx.params;
  const body = (await req.json()) as { status: ApplicationStatus; vetting: Vetting; memberClosed?: boolean };
  if (!STATUSES.includes(body.status)) return NextResponse.json({ error: "bad_status" }, { status: 400 });

  const apps = await readApplications();
  const i = apps.findIndex((a) => a.id === id);
  if (i < 0) return NextResponse.json({ error: "not_found" }, { status: 404 });

  for (const s of Object.values(body.vetting.scores)) {
    if (s.score != null && (!Number.isInteger(s.score) || s.score < 0 || s.score > 5)) {
      return NextResponse.json({ error: "bad_score" }, { status: 400 });
    }
  }

  const decision = decide(apps[i].type, body.vetting);
  if (body.vetting.decision.outcome === "admit" && decision.suggestion !== "admit") {
    return NextResponse.json({ error: "rule_not_met", decision }, { status: 422 });
  }

  apps[i] = { ...apps[i], status: body.status, vetting: body.vetting };
  let stored = await writeApplications(apps);

  // Re-verifying an existing member moves their "Verified" date forward.
  // A closed company is removed from every listing (it stays in the private records).
  const memberId = apps[i].memberId;
  const reverified = body.vetting.decision.outcome === "admit";
  if (memberId && (reverified || typeof body.memberClosed === "boolean")) {
    const members = await readMembers();
    const verifiedAt = body.vetting.callDate ?? new Date().toISOString().slice(0, 10);
    for (const list of [members.startups, members.investors, members.incubators] as { id: string; verifiedAt: string | null; closed: boolean }[][]) {
      const m = list.find((x) => x.id === memberId);
      if (!m) continue;
      if (reverified) m.verifiedAt = verifiedAt;
      if (typeof body.memberClosed === "boolean") m.closed = body.memberClosed;
    }
    stored = (await writeMembers(members)) && stored;
  }
  return NextResponse.json({ ok: true, stored, decision });
}
