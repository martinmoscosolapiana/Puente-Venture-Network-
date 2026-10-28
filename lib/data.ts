import dealsJson from "@/data/deals.json";
import membersJson from "@/data/members.json";
import type { Deal, DiasporaMember, InvestorMember, Member, Region, StartupMember } from "@/types";

/** Every deal record, including ones still waiting to be checked. Never render this directly. */
const allDeals = dealsJson as Deal[];

/**
 * The only deals the site may show: checked against their source, with coordinates.
 * Deals marked "to_verify" never leave this file.
 */
export const verifiedDeals: Deal[] = allDeals.filter(
  (d) => d.status === "verified" && d.sourceUrl && d.lat != null && d.lng != null,
);

export const startups = membersJson.startups as StartupMember[];
export const investors = membersJson.investors as InvestorMember[];
export const diaspora = membersJson.diaspora as DiasporaMember[];
export const members: Member[] = [...startups, ...investors, ...diaspora];

export function memberById(id: string) {
  return members.find((m) => m.id === id);
}

export function memberCity(m: Member) {
  return m.type === "diaspora" ? m.homeCity : m.city;
}

export const memberCities = Array.from(new Set(members.map(memberCity))).sort((a, b) => a.localeCompare(b, "es"));

export const REGION_ORDER: Region[] = ["caribbean", "antioquia", "coffee", "pacific", "santanderes", "andean", "bogota"];

/** The headline statistic and its source (KPMG Colombia Tech Report 2026, via Ecosistema Startup). */
export const HEADLINE_STAT = {
  startupsShare: 30,
  capitalShare: 6.2,
  sourceUrl: "https://ecosistemastartup.com/medellin-crea-30-de-startups-de-colombia-pero-solo-recibe-62-del-capital/",
};

/** Approximate city centres, used for the hero map and connection lines. */
export const CITY_POINTS: Record<string, [number, number]> = {
  Barranquilla: [-74.7813, 10.9685],
  Cartagena: [-75.4794, 10.391],
  Medellín: [-75.5812, 6.2442],
  Bogotá: [-74.0721, 4.711],
  Cali: [-76.532, 3.4516],
  Bucaramanga: [-73.1227, 7.1193],
  Pereira: [-75.6946, 4.8133],
};
