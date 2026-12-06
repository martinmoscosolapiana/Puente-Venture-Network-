import "server-only";
import { sqlSafe } from "@/lib/db";

/** Analytics events Puente records. No personal data goes in props. */
export const EVENT_NAMES = ["job_view", "apply_click", "whatsapp_share", "map_filter_used", "ref_click", "fellows_form_submit"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export async function track(name: EventName, props: Record<string, string | number | boolean | null> = {}) {
  await sqlSafe("insert into events (name, props) values ($1, $2)", [name, JSON.stringify(props)]);
}

/** Referral codes only count when they belong to an approved embajador. */
export async function isApprovedRef(code: string | null | undefined) {
  if (!code || !/^[A-Za-z0-9_-]{3,32}$/.test(code)) return false;
  const rows = await sqlSafe<{ ok: number }>("select 1 as ok from ambassadors where ref_code = $1 and status = 'approved' limit 1", [code]);
  return rows.length > 0;
}
