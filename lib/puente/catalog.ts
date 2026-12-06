import "server-only";
import { cache } from "react";
import { CITIES, JOBS, SECTORS, STARTUPS, slugify, type CityKey, type Job, type Sector, type Startup } from "@/lib/radar/data";
import { sqlSafe } from "@/lib/db";
import { SEED } from "./seed";
import { categoryOf, cleanLocation, hasSalary, noExperienceOf, workModeOf, type PJob, type PStartup } from "./model";

/** Fields an admin may set on a startup (stored as JSON in startup_edits). */
export const STARTUP_EDITABLE = [
  "title",
  "about",
  "domain",
  "sector",
  "city",
  "careersUrl",
  "funding_stage",
  "last_round_amount_usd",
  "last_round_date",
  "investors",
  "accelerators",
  "team_size_range",
  "founded_year",
  "verified_by_puente_date",
  "status_note",
  "status_note_date",
] as const;

/** Fields an admin may set on a job (stored as JSON in job_edits). */
export const JOB_EDITABLE = [
  "title",
  "startupId",
  "url",
  "location",
  "salary_min_cop",
  "salary_max_cop",
  "contract_type",
  "social_security_paid",
  "work_mode",
  "english_required",
  "category",
  "education_level",
  "no_experience",
  "verified_at",
  "hidden",
] as const;

type Edit = { data: Record<string, unknown>; manual: boolean };

function baseStartup(s: Startup): PStartup {
  const seed = SEED[s.id];
  return {
    ...s,
    funding_stage: seed?.funding_stage ?? null,
    last_round_amount_usd: seed?.last_round_amount_usd ?? null,
    last_round_date: seed?.last_round_date ?? null,
    investors: seed?.investors ?? [],
    accelerators: seed?.accelerators ?? [],
    team_size_range: seed?.team_size_range ?? null,
    founded_year: seed?.founded_year ?? s.founded,
    verified_by_puente_date: null,
    status_note: null,
    status_note_date: null,
    hiring_now: false,
    open_jobs: 0,
    manual: false,
  };
}

function baseJob(j: Job): PJob {
  return {
    ...j,
    location: cleanLocation(j.location ?? ""),
    salary_min_cop: null,
    salary_max_cop: null,
    contract_type: null,
    social_security_paid: null,
    work_mode: workModeOf(j),
    english_required: null,
    category: categoryOf(j),
    education_level: null,
    no_experience: noExperienceOf(j),
    verified_at: null,
    manual: false,
  };
}

function pickEditable<T extends object>(target: T, data: Record<string, unknown>, keys: readonly string[]) {
  const out = { ...target } as Record<string, unknown>;
  for (const k of keys) if (k in data) out[k] = data[k];
  return out as T;
}

function manualStartup(id: string, d: Record<string, unknown>): PStartup | null {
  const name = String(d.title ?? "").trim();
  if (!name) return null;
  const city = (d.city as CityKey) in CITIES ? (d.city as CityKey) : "colombia";
  const sector = (SECTORS as readonly string[]).includes(String(d.sector)) ? (d.sector as Sector) : "Other";
  const c = CITIES[city];
  const s: Startup = {
    id,
    title: name,
    initials: name.slice(0, 2).toUpperCase(),
    domain: (d.domain as string) || null,
    sector,
    city,
    lng: Number(d.lng) || c.lng,
    lat: Number(d.lat) || c.lat,
    stage: "Unknown",
    raised: null,
    raisedShort: null,
    founded: Number(d.founded_year) || null,
    about: String(d.about ?? ""),
    status: "operating",
    careersUrl: (d.careersUrl as string) || null,
    ats: null,
    sources: [],
    logo: null,
    featured: false,
  };
  return { ...pickEditable(baseStartup(s), d, STARTUP_EDITABLE), manual: true };
}

export type Catalog = { startups: PStartup[]; jobs: PJob[]; total: { startups: number; jobs: number } };

/**
 * Startups and jobs with hand-verified edits applied.
 * "public": only startups verified by Puente, and only their jobs that have a verified_at date (anti-scam rule).
 * "internal": everything, for /radar and /admin.
 */
export const getCatalog = cache(async (scope: "public" | "internal"): Promise<Catalog> => {
  const [sEdits, jEdits] = await Promise.all([
    sqlSafe<{ startup_id: string; data: Record<string, unknown>; manual: boolean }>("select startup_id, data, manual from startup_edits"),
    sqlSafe<{ job_id: string; data: Record<string, unknown>; manual: boolean }>("select job_id, data, manual from job_edits"),
  ]);
  const sMap = new Map<string, Edit>(sEdits.map((r) => [r.startup_id, { data: r.data ?? {}, manual: r.manual }]));
  const jMap = new Map<string, Edit>(jEdits.map((r) => [r.job_id, { data: r.data ?? {}, manual: r.manual }]));

  let startups: PStartup[] = STARTUPS.map((s) => {
    const e = sMap.get(s.id);
    return e ? pickEditable(baseStartup(s), e.data, STARTUP_EDITABLE) : baseStartup(s);
  });
  for (const [id, e] of sMap) if (e.manual) {
    const m = manualStartup(id, e.data);
    if (m) startups.push(m);
  }

  let jobs = JOBS.map((j) => {
    const e = jMap.get(j.id);
    return e ? pickEditable(baseJob(j), e.data, JOB_EDITABLE) : baseJob(j);
  });
  for (const [id, e] of jMap) if (e.manual && e.data.title && e.data.startupId) {
    const base: Job = { id, title: String(e.data.title), startupId: String(e.data.startupId), fn: "operations", type: "Full-time", mode: "Onsite", location: String(e.data.location ?? ""), url: String(e.data.url ?? ""), postedAt: (e.data.verified_at as string) ?? null, daysAgo: 0, featured: false };
    jobs.push({ ...pickEditable(baseJob(base), e.data, JOB_EDITABLE), manual: true });
  }
  jobs = jobs.map((j) => ({ ...j, location: cleanLocation(j.location ?? "") }));
  const total = { startups: startups.length, jobs: jobs.length };
  if (scope === "public") {
    jobs = jobs.filter((j) => !j.hidden);
    startups = startups.filter((s) => s.verified_by_puente_date && s.status !== "shut down");
    const ok = new Set(startups.map((s) => s.id));
    jobs = jobs.filter((j) => ok.has(j.startupId) && j.verified_at);
  }

  const count = new Map<string, number>();
  for (const j of jobs) count.set(j.startupId, (count.get(j.startupId) ?? 0) + 1);
  startups = startups.map((s) => ({ ...s, open_jobs: count.get(s.id) ?? 0, hiring_now: (count.get(s.id) ?? 0) > 0 }));

  // Jobs with a published salary first, then the newest.
  jobs.sort((a, b) => Number(hasSalary(b)) - Number(hasSalary(a)) || a.daysAgo - b.daysAgo);
  return { startups, jobs, total };
});

export async function getStartup(id: string, scope: "public" | "internal") {
  const c = await getCatalog(scope);
  const s = c.startups.find((x) => x.id === id);
  return s ? { startup: s, jobs: c.jobs.filter((j) => j.startupId === id), catalog: c } : null;
}

export async function getJob(id: string, scope: "public" | "internal") {
  const c = await getCatalog(scope);
  const job = c.jobs.find((j) => j.id === id);
  const startup = job && c.startups.find((s) => s.id === job.startupId);
  return job && startup ? { job, startup, catalog: c } : null;
}

export const newStartupId = (name: string) => slugify(name);
