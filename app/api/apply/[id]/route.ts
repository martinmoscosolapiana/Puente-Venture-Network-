import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getJob } from "@/lib/puente/catalog";
import { isApprovedRef, track } from "@/lib/puente/events";
import { sqlSafe } from "@/lib/db";

/**
 * "Aplicar" goes through here: we record apply_click (and the embajador's referral code, if the visitor
 * arrived through one) and then send the person to the startup's own job posting. Only public, verified jobs.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = await getJob(id, "public");
  if (!found || !found.job.url) return NextResponse.redirect(new URL(`/mapa?tab=empleos`, _req.url));
  const cookieRef = (await cookies()).get("puente_ref")?.value ?? null;
  const ref = (await isApprovedRef(cookieRef)) ? cookieRef : null;
  await track("apply_click", { job: id, startup: found.startup.id, ref });
  if (ref) await sqlSafe("insert into referral_clicks (ref_code, job_id, kind) values ($1, $2, 'apply')", [ref, id]);
  return NextResponse.redirect(found.job.url);
}
