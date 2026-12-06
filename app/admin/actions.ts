"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { JOB_EDITABLE, STARTUP_EDITABLE, newStartupId } from "@/lib/puente/catalog";

/* /admin is protected by middleware (ADMIN_PASSWORD), and server actions post to the /admin page they live on. */

const NUMERIC = new Set(["last_round_amount_usd", "founded_year", "salary_min_cop", "salary_max_cop", "lng", "lat"]);
const BOOLEAN = new Set(["social_security_paid", "no_experience", "hidden"]);
const LISTS = new Set(["investors", "accelerators"]);

/** Read a form into an edit object. Empty inputs mean "unknown" (null), never 0 or "". */
function readFields(form: FormData, keys: readonly string[]) {
  const data: Record<string, unknown> = {};
  for (const k of keys) {
    if (!form.has(k) && !BOOLEAN.has(k)) continue;
    const raw = String(form.get(k) ?? "").trim();
    if (BOOLEAN.has(k)) {
      const v = form.get(k);
      data[k] = v === "yes" ? true : v === "no" ? false : v === "on" ? true : k === "hidden" || k === "no_experience" ? false : null;
    } else if (NUMERIC.has(k)) data[k] = raw === "" ? null : Number(raw.replace(/[^\d.-]/g, ""));
    else if (LISTS.has(k)) data[k] = raw ? raw.split(",").map((x) => x.trim()).filter(Boolean) : [];
    else data[k] = raw === "" ? null : raw;
  }
  return data;
}

/** Only known moderation states can be stored. */
function status(form: FormData, allowed: string[]) {
  const v = String(form.get("status") ?? "");
  if (!allowed.includes(v)) throw new Error(`Invalid status: ${v}`);
  return v;
}

function refresh() {
  for (const p of ["/empleos", "/mapa", "/primer-empleo", "/historias", "/admin"]) revalidatePath(p, "layout");
  revalidatePath("/", "layout");
}

export async function saveStartup(form: FormData) {
  const id = String(form.get("id"));
  const data = readFields(form, [...STARTUP_EDITABLE, "lng", "lat"]);
  await sql(
    `insert into startup_edits (startup_id, data, manual) values ($1, $2, false)
     on conflict (startup_id) do update set data = startup_edits.data || excluded.data, updated_at = now()`,
    [id, JSON.stringify(data)],
  );
  refresh();
  redirect(`/admin/startups/${id}?saved=1`);
}

export async function createStartup(form: FormData) {
  const name = String(form.get("title") ?? "").trim();
  if (!name) redirect("/admin/startups?error=name");
  const id = newStartupId(name);
  const data = readFields(form, [...STARTUP_EDITABLE, "lng", "lat"]);
  await sql(`insert into startup_edits (startup_id, data, manual) values ($1, $2, true) on conflict (startup_id) do nothing`, [id, JSON.stringify(data)]);
  refresh();
  redirect(`/admin/startups/${id}?saved=1`);
}

export async function saveJob(form: FormData) {
  const id = String(form.get("id"));
  const data = readFields(form, JOB_EDITABLE);
  if (form.get("verify_now") === "on") data.verified_at = new Date().toISOString().slice(0, 10);
  await sql(
    `insert into job_edits (job_id, data, manual) values ($1, $2, false)
     on conflict (job_id) do update set data = job_edits.data || excluded.data, updated_at = now()`,
    [id, JSON.stringify(data)],
  );
  refresh();
  redirect(`/admin/jobs/${encodeURIComponent(id)}?saved=1`);
}

export async function createJob(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  const startupId = String(form.get("startupId") ?? "").trim();
  if (!title || !startupId) redirect("/admin/jobs?error=missing");
  const id = `${startupId}-m${Date.now().toString(36)}`;
  const data = readFields(form, JOB_EDITABLE);
  await sql(`insert into job_edits (job_id, data, manual) values ($1, $2, true)`, [id, JSON.stringify(data)]);
  refresh();
  redirect(`/admin/jobs/${encodeURIComponent(id)}?saved=1`);
}

export async function saveStory(form: FormData) {
  const f = (k: string) => String(form.get(k) ?? "").trim() || null;
  const id = f("id");
  const values = [f("startup_id"), f("first_name"), f("role"), f("category"), f("background"), f("quote"), f("video_url"), f("published_at")];
  if (id) await sql(`update stories set startup_id=$1, first_name=$2, role=$3, category=$4, background=$5, quote=$6, video_url=$7, published_at=$8 where id=$9`, [...values, Number(id)]);
  else await sql(`insert into stories (startup_id, first_name, role, category, background, quote, video_url, published_at) values ($1,$2,$3,$4,$5,$6,$7,$8)`, values);
  refresh();
  redirect("/admin/historias?saved=1");
}

export async function deleteStory(form: FormData) {
  await sql("delete from stories where id = $1", [Number(form.get("id"))]);
  refresh();
  redirect("/admin/historias");
}

export async function setAmbassadorStatus(form: FormData) {
  await sql("update ambassadors set status = $1 where id = $2", [status(form, ["approved", "rejected", "pending"]), Number(form.get("id"))]);
  refresh();
  redirect("/admin/embajadores");
}

export async function moderateQuestion(form: FormData) {
  const answer = String(form.get("answer") ?? "").trim() || null;
  await sql("update questions set status = $1, answer = coalesce($2, answer) where id = $3", [status(form, ["approved", "rejected", "pending"]), answer, Number(form.get("id"))]);
  refresh();
  redirect("/admin/preguntas");
}

export async function setFellowStatus(form: FormData) {
  await sql("update fellows_applications set status = $1 where id = $2", [status(form, ["new", "contacted", "shortlisted", "declined"]), Number(form.get("id"))]);
  redirect("/admin/fellows");
}
