import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { EVENT_NAMES, isApprovedRef, track, type EventName } from "@/lib/puente/events";
import { sqlSafe } from "@/lib/db";

/** Browser analytics beacon: { name, props }. Only known event names and short scalar props are stored. */
export async function POST(req: Request) {
  let body: { name?: string; props?: Record<string, unknown> } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!EVENT_NAMES.includes(body.name as EventName)) return NextResponse.json({ ok: false }, { status: 400 });
  const props: Record<string, string | number | boolean | null> = {};
  for (const [k, v] of Object.entries(body.props ?? {}).slice(0, 12)) {
    if (typeof v === "string") props[k.slice(0, 40)] = v.slice(0, 120);
    else if (typeof v === "number" || typeof v === "boolean" || v === null) props[k.slice(0, 40)] = v;
  }
  const ref = (await cookies()).get("puente_ref")?.value;
  if (ref && (await isApprovedRef(ref))) props.ref = ref;
  await track(body.name as EventName, props);
  if (body.name === "ref_click" && typeof props.code === "string" && (await isApprovedRef(props.code))) {
    await sqlSafe("insert into referral_clicks (ref_code, job_id, kind) values ($1, $2, 'visit')", [props.code, (props.job as string) ?? null]);
  }
  return NextResponse.json({ ok: true });
}
