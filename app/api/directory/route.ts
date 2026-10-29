import { NextResponse } from "next/server";
import { memberDirectory } from "@/lib/server/projections";
import { currentMember } from "@/lib/server/session";

/** Members-only profiles, including contact details. Logged-in members only. */
export async function GET() {
  if (!(await currentMember())) return NextResponse.json({ error: "Members only" }, { status: 401 });
  return NextResponse.json(await memberDirectory(), { headers: { "Cache-Control": "private, no-store" } });
}
