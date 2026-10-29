import dealsJson from "@/data/deals.json";
import type { Deal, MemberPublic, Region } from "@/types";

/** Every deal record, including ones still waiting to be checked. Never render this directly. */
const allDeals = dealsJson as Deal[];

/**
 * The only deals the site may show: checked against their source, with coordinates.
 * Deals marked "to_verify" never leave this file.
 */
export const verifiedDeals: Deal[] = allDeals.filter(
  (d) => d.status === "verified" && d.sourceUrl && d.lat != null && d.lng != null,
);

/** Where a member's pin sits: a diaspora member's home city, otherwise their city. */
export function memberCity(m: MemberPublic) {
  return m.type === "investor" && m.diaspora && m.homeCity ? m.homeCity : m.city;
}

export const REGION_ORDER: Region[] = ["caribbean", "antioquia", "coffee", "pacific", "santanderes", "andean", "bogota"];

export const SECTORS = ["agritech", "fintech", "logistics", "health", "edtech", "climate", "saas", "ecommerce"] as const;
export const STAGES = ["pre-seed", "seed", "series-a", "series-b-plus"] as const;
export const BUSINESS_MODELS = ["b2b", "b2c", "b2b2c", "marketplace"] as const;
export const MARKETS = ["colombia", "latam", "us", "europe", "global"] as const;
export const REVENUE_BANDS = ["none", "lt100k", "100k-1m", "1m-5m", "5m-plus"] as const;
export const FUNDING_SOURCES = ["local", "regional", "foreign", "none"] as const;
export const WANTS = ["investors", "mentors", "hires", "customers", "accelerator"] as const;
export const INVESTOR_KINDS = ["vc_fund", "corporate_vc", "angel", "angel_network", "family_office", "mentor_only"] as const;
export const PROGRAMME_TYPES = ["incubator", "accelerator", "venture_studio"] as const;
export const FORMATS = ["remote", "in_person", "hybrid"] as const;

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
