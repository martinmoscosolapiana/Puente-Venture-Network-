import "server-only";
import { sqlSafe } from "@/lib/db";

/** Analytics events Puente records. No personal data goes in props. */
export const EVENT_NAMES = ["job_view", "apply_click", "whatsapp_share", "map_filter_used", "ref_click", "fellows_form_submit"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export async function track(name: EventName, props: Record<string, string | number | boolean | null> = {}) {
  await sqlSafe("insert into events (name, props) values ($1, $2)", [name, JSON.stringify(props)]);
}
