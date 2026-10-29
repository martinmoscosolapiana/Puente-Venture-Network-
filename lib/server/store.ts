import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import applicationsSeed from "@/data/samples/applications.sample.json";
import incubatorsSeed from "@/data/samples/incubators.sample.json";
import investorsSeed from "@/data/samples/investors.sample.json";
import startupsSeed from "@/data/samples/startups.sample.json";
import type { Application, IncubatorRecord, InvestorRecord, MemberRecord, StartupRecord } from "@/types";

/*
 * Private storage. Real applications, vetting and contact details are written to private/
 * (gitignored) when the site runs locally. Until a file exists there, the committed sample
 * data is used. On hosts with a read-only filesystem (Vercel), writes fail and callers get
 * stored: false.
 */

export const PRIVATE_DIR = path.join(process.cwd(), "private");
const MEMBERS_FILE = path.join(PRIVATE_DIR, "members.json");
const APPLICATIONS_FILE = path.join(PRIVATE_DIR, "applications.json");
export const UPLOADS_DIR = path.join(PRIVATE_DIR, "uploads");

interface MembersFile {
  startups: StartupRecord[];
  investors: InvestorRecord[];
  incubators: IncubatorRecord[];
}

async function readOr<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return structuredClone(fallback);
  }
}

async function write(file: string, data: unknown) {
  try {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function readMembers(): Promise<MembersFile> {
  const seed = {
    startups: startupsSeed.startups,
    investors: investorsSeed.investors,
    incubators: incubatorsSeed.incubators,
  } as unknown as MembersFile;
  return readOr(MEMBERS_FILE, seed);
}

export async function writeMembers(m: MembersFile) {
  return write(MEMBERS_FILE, m);
}

export async function allMembers(): Promise<MemberRecord[]> {
  const m = await readMembers();
  return [...m.startups, ...m.investors, ...m.incubators];
}

export async function readApplications(): Promise<Application[]> {
  return readOr(APPLICATIONS_FILE, applicationsSeed as unknown as Application[]);
}

export async function writeApplications(apps: Application[]) {
  return write(APPLICATIONS_FILE, apps);
}

export async function saveUpload(appId: string, file: File) {
  try {
    const dir = path.join(UPLOADS_DIR, appId);
    await mkdir(dir, { recursive: true });
    const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-80);
    const dest = path.join(dir, safe);
    await writeFile(dest, Buffer.from(await file.arrayBuffer()));
    return path.relative(PRIVATE_DIR, dest);
  } catch {
    return null;
  }
}
