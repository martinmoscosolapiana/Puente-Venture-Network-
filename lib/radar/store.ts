"use client";

import { useCallback, useSyncExternalStore } from "react";
import { JOBS, startupById, type FunctionKey, type Job, type CityKey, type JobType, type Mode, type Sector, type Stage } from "./data";

/** Everything Radar remembers lives in this browser only (localStorage). Nothing is sent anywhere. */

export type Prefs = {
  jobType: JobType | null;
  roles: FunctionKey[];
  experience: string | null;
  modes: Mode[];
  cities: CityKey[];
  stages: Stage[];
  sectors: Sector[];
  languages: string[];
  salary: string | null;
  status: string | null;
  start: string | null;
};
export type Profile = { name: string; linkedin: string; work: string; couldStart: string; languages: string; permit: string };
export type Alert = { id: string; fn: FunctionKey | "any"; city: CityKey | "any"; freq: "daily" | "weekly" };

export const EMPTY_PREFS: Prefs = { jobType: null, roles: [], experience: null, modes: [], cities: [], stages: [], sectors: [], languages: [], salary: null, status: null, start: null };
const EMPTY_PROFILE: Profile = { name: "", linkedin: "", work: "", couldStart: "", languages: "", permit: "" };

const DEFAULTS = {
  account: "" as string,
  prefs: EMPTY_PREFS,
  profile: EMPTY_PROFILE,
  savedJobs: [] as string[],
  savedStartups: [] as string[],
  alerts: [] as Alert[],
  newsletter: "" as string,
  sidebar: "slim" as "slim" | "labels",
};
type Store = typeof DEFAULTS;

const listeners = new Set<() => void>();
const cache = new Map<string, unknown>();

function read<K extends keyof Store>(key: K): Store[K] {
  if (cache.has(key)) return cache.get(key) as Store[K];
  let value = DEFAULTS[key];
  try {
    const raw = localStorage.getItem(`puente.radar.${key}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      const d = DEFAULTS[key];
      value = typeof d === "object" && !Array.isArray(d) ? { ...d, ...parsed } : parsed;
    }
  } catch {
    /* storage unavailable or unreadable: use the default */
  }
  cache.set(key, value);
  return value;
}

function write<K extends keyof Store>(key: K, value: Store[K]) {
  cache.set(key, value);
  try {
    localStorage.setItem(`puente.radar.${key}`, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep it for this visit only */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** A saved Radar value, shared by every component that reads it. */
export function useRadar<K extends keyof Store>(key: K): [Store[K], (v: Store[K] | ((prev: Store[K]) => Store[K])) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => DEFAULTS[key],
  );
  const set = useCallback((v: Store[K] | ((prev: Store[K]) => Store[K])) => write(key, typeof v === "function" ? (v as (p: Store[K]) => Store[K])(read(key)) : v), [key]);
  return [value, set];
}

export function toggleIn<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/** Does a role fit what the person told us? Empty answers match everything. */
export function matches(job: Job, p: Prefs) {
  const s = startupById(job.startupId)!;
  return (
    (!p.jobType || job.type === p.jobType) &&
    (!p.roles.length || p.roles.includes(job.fn)) &&
    (!p.modes.length || p.modes.includes(job.mode)) &&
    (!p.cities.length || p.cities.includes(s.city) || job.mode === "Remote") &&
    (!p.stages.length || p.stages.includes(s.stage)) &&
    (!p.sectors.length || p.sectors.includes(s.sector))
  );
}

export const matchingJobs = (p: Prefs) => JOBS.filter((j) => matches(j, p));
