import a16zJson from "@/data/samples/demo-a16z.json";
import incubatorsJson from "@/data/samples/incubators.sample.json";
import investorsJson from "@/data/samples/investors.sample.json";
import messagesJson from "@/data/samples/messages.sample.json";
import startupsJson from "@/data/samples/startups.sample.json";
import type { Directory, IncubatorMemberView, InvestorMemberView, StartupMemberView } from "@/types";

/*
 * The demo's dataset. Every company and person here is fictional sample data, so it can ship
 * to the browser: demo mode needs no backend. Real member data never goes through this file;
 * it stays behind lib/server/projections.ts and /api/directory.
 *
 * To swap in different sample data, edit the JSON files in data/samples/.
 */

const strip = <T extends { consent?: unknown }>(x: T) => {
  const { consent, ...rest } = x;
  void consent;
  return rest;
};

export const demoStartups = (startupsJson.startups as unknown[]).map((s) => strip(s as StartupMemberView & { consent?: unknown })) as StartupMemberView[];
export const demoInvestors = (investorsJson.investors as unknown[]).map((s) => strip(s as InvestorMemberView & { consent?: unknown })) as InvestorMemberView[];
export const demoIncubators = (incubatorsJson.incubators as unknown[]).map((s) => strip(s as IncubatorMemberView & { consent?: unknown })) as IncubatorMemberView[];

/** Demo-only profile of a real firm: tagged "Demo profile – not a member", no logo, no invented facts. */
export const a16zProfile = a16zJson.investor as unknown as InvestorMemberView;

export const demoDirectory: Directory = { startups: demoStartups, investors: demoInvestors, incubators: demoIncubators };

/** The accelerator listed alongside investors (it is an incubator/accelerator member). */
export const demoAccelerators = demoIncubators.filter((p) => p.programmeType === "accelerator");

export interface DemoMessage {
  from: "startup" | "investor";
  at: string;
  lang: string;
  text: string;
}

export interface Conversation {
  id: string;
  startupId: string;
  investorId: string;
  intro: { from: "startup" | "investor"; status: "pending" | "accepted" | "declined" } | null;
  unreadFor: ("startup" | "investor")[];
  messages: DemoMessage[];
}

export const initialConversations = messagesJson.conversations as Conversation[];

export function startupById(id: string) {
  return demoStartups.find((s) => s.id === id);
}

export function investorById(id: string) {
  return id === a16zProfile.id ? a16zProfile : demoInvestors.find((i) => i.id === id);
}
