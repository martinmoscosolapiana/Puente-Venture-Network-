import { STARTUP_OPTIONAL_PUBLIC } from "@/types";
import type {
  Directory,
  IncubatorPublic,
  InvestorPublic,
  MemberRecord,
  PublicDirectory,
  StartupPublic,
  StartupRecord,
} from "@/types";
import { readMembers } from "./store";

/*
 * The only way member data leaves the server. Pages receive one of these projections,
 * never a raw record: public for everyone, member view for logged-in members.
 * Consent and admin-only vetting data are never included.
 */

function startupPublic(r: StartupRecord): StartupPublic {
  const { members, contact, consent, ...rest } = r;
  void members;
  void contact;
  const out: Record<string, unknown> = { ...rest };
  for (const k of STARTUP_OPTIONAL_PUBLIC) if (!consent.publicFields.includes(k)) delete out[k];
  return out as StartupPublic;
}

export function toPublic(r: MemberRecord) {
  if (r.type === "startup") return startupPublic(r);
  const { contact, consent, ...rest } = r as MemberRecord & { members?: unknown };
  void contact;
  void consent;
  if ("members" in rest) delete (rest as { members?: unknown }).members;
  return rest as InvestorPublic | IncubatorPublic;
}

export function toMemberView<T extends MemberRecord>(r: T): Omit<T, "consent"> {
  const { consent, ...rest } = r;
  void consent;
  return rest;
}

/** Closed companies are removed from every listing. */
const open = <T extends { closed: boolean }>(xs: T[]) => xs.filter((x) => !x.closed);

export async function publicDirectory(): Promise<PublicDirectory> {
  const m = await readMembers();
  return {
    startups: open(m.startups).map(startupPublic),
    investors: open(m.investors).map((r) => toPublic(r) as InvestorPublic),
    incubators: open(m.incubators).map((r) => toPublic(r) as IncubatorPublic),
  };
}

export async function memberDirectory(): Promise<Directory> {
  const m = await readMembers();
  return {
    startups: open(m.startups).map(toMemberView),
    investors: open(m.investors).map(toMemberView),
    incubators: open(m.incubators).map(toMemberView),
  };
}

/** Member view without contact details, for the public demo tour. */
export async function tourDirectory(): Promise<Directory> {
  const d = await memberDirectory();
  const strip = <T extends { contact: unknown }>(x: T) => ({ ...x, contact: { email: "" } });
  return { startups: d.startups.map(strip), investors: d.investors.map(strip), incubators: d.incubators.map(strip) };
}
