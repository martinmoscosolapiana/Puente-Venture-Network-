/**
 * Puente Radar data: real Colombian startups (lib/radar/companies.json, from research) and their real
 * open roles (lib/radar/jobs.json, pulled from public job boards by `node scripts/radar-sync.mjs`).
 * Facts can go out of date: each company keeps its sources so they can be re-checked.
 */
import companiesJson from "./companies.json";
import jobsJson from "./jobs.json";
import logosJson from "./logos.json";

const LOGOS = logosJson as Record<string, string>;

export const CITIES = {
  bogota: { name: "Bogotá", region: "Bogotá D.C.", lng: -74.0721, lat: 4.711 },
  medellin: { name: "Medellín", region: "Antioquia", lng: -75.5812, lat: 6.2442 },
  cali: { name: "Cali", region: "Valle del Cauca", lng: -76.532, lat: 3.4516 },
  barranquilla: { name: "Barranquilla", region: "Atlántico", lng: -74.7813, lat: 10.9685 },
  bucaramanga: { name: "Bucaramanga", region: "Santander", lng: -73.1227, lat: 7.1193 },
  pereira: { name: "Pereira", region: "Risaralda", lng: -75.6946, lat: 4.8133 },
  cartagena: { name: "Cartagena", region: "Bolívar", lng: -75.4794, lat: 10.391 },
  manizales: { name: "Manizales", region: "Caldas", lng: -75.5174, lat: 5.0703 },
  santamarta: { name: "Santa Marta", region: "Magdalena", lng: -74.199, lat: 11.2408 },
  ibague: { name: "Ibagué", region: "Tolima", lng: -75.2322, lat: 4.4389 },
  pasto: { name: "Pasto", region: "Nariño", lng: -77.2811, lat: 1.2136 },
  cucuta: { name: "Cúcuta", region: "Norte de Santander", lng: -72.4967, lat: 7.8939 },
  armenia: { name: "Armenia", region: "Quindío", lng: -75.6812, lat: 4.5339 },
  villavicencio: { name: "Villavicencio", region: "Meta", lng: -73.6266, lat: 4.142 },
  monteria: { name: "Montería", region: "Córdoba", lng: -75.8814, lat: 8.7479 },
  popayan: { name: "Popayán", region: "Cauca", lng: -76.6064, lat: 2.4448 },
  neiva: { name: "Neiva", region: "Huila", lng: -75.2819, lat: 2.9273 },
  tunja: { name: "Tunja", region: "Boyacá", lng: -73.3678, lat: 5.5353 },
  rionegro: { name: "Rionegro", region: "Antioquia", lng: -75.3746, lat: 6.1551 },
  envigado: { name: "Envigado", region: "Antioquia", lng: -75.5917, lat: 6.1759 },
  chia: { name: "Chía", region: "Cundinamarca", lng: -74.0581, lat: 4.8617 },
  /** City not confirmed by the research: listed, but kept off the map. */
  colombia: { name: "Colombia", region: "City not confirmed", lng: -74.3, lat: 4.6 },
} satisfies Record<string, { name: string; region: string; lng: number; lat: number }>;
export type CityKey = keyof typeof CITIES;

export const SECTORS = [
  "Fintech",
  "Insurtech",
  "Logistics",
  "Mobility",
  "Retail tech",
  "Foodtech",
  "Healthtech",
  "Edtech",
  "HR tech",
  "Legal tech",
  "Proptech",
  "Agtech",
  "Climate",
  "AI & Data",
  "B2B SaaS",
  "Travel",
  "Media",
  "Other",
] as const;
export type Sector = (typeof SECTORS)[number];

export const SECTOR_COLOR: Record<Sector, string> = {
  Fintech: "#0B5D3B",
  Insurtech: "#065F46",
  Logistics: "#B45309",
  Mobility: "#334155",
  "Retail tech": "#C2410C",
  Foodtech: "#A16207",
  Healthtech: "#BE123C",
  Edtech: "#4338CA",
  "HR tech": "#1D4ED8",
  "Legal tech": "#7C2D12",
  Proptech: "#0F766E",
  Agtech: "#4D7C0F",
  Climate: "#15803D",
  "AI & Data": "#6D28D9",
  "B2B SaaS": "#0E7490",
  Travel: "#0369A1",
  Media: "#9D174D",
  Other: "#475569",
};

export const STAGES = ["Pre-seed", "Seed", "Series A", "Series B", "Series C+", "Acquired", "Public", "Bootstrapped", "Unknown"] as const;
export type Stage = (typeof STAGES)[number];

export const FUNCTIONS = [
  { key: "founding", label: "Founding", group: "Join early", blurb: "Early hires who wear many hats, in any function.", examples: ["Founding Engineer", "Founder's Associate", "Chief of Staff"] },
  { key: "engineering", label: "Engineering", group: "Build the product", blurb: "Building the product: code, data and infrastructure.", examples: ["Software Engineer", "Data Engineer", "QA Engineer"] },
  { key: "product", label: "Product", group: "Build the product", blurb: "Deciding what gets built and why.", examples: ["Product Manager", "Product Owner", "Product Analyst"] },
  { key: "design", label: "Design", group: "Build the product", blurb: "How the product looks, feels and works.", examples: ["Product Designer", "UX Researcher", "UI Designer"] },
  { key: "sales", label: "Sales", group: "Grow the business", blurb: "Finding customers and closing deals.", examples: ["Account Executive", "SDR", "Key Account Manager"] },
  { key: "marketing", label: "Marketing", group: "Grow the business", blurb: "Getting the word out and bringing people in.", examples: ["Growth Marketer", "Content Lead", "CRM Analyst"] },
  { key: "operations", label: "Operations", group: "Run the business", blurb: "Making the company and its service run day to day.", examples: ["Operations Analyst", "Ops Lead", "Supply Coordinator"] },
  { key: "customer", label: "Customer Success", group: "Run the business", blurb: "Keeping customers happy and helping them grow.", examples: ["Customer Success Manager", "Support Specialist"] },
  { key: "finance", label: "Finance", group: "Run the business", blurb: "Money, risk and the numbers behind decisions.", examples: ["Financial Analyst", "Accountant", "Risk Analyst"] },
] as const;
export type FunctionKey = (typeof FUNCTIONS)[number]["key"];

export type Mode = "Onsite" | "Hybrid" | "Remote";
export type JobType = "Full-time" | "Internship";

type RawCompany = {
  name: string;
  domain?: string | null;
  about?: string | null;
  sector?: string | null;
  city?: string | null;
  founded?: number | string | null;
  stage?: string | null;
  raised?: string | null;
  status?: string | null;
  careersUrl?: string | null;
  ats?: { provider: string; slug: string } | null;
  sources?: string[];
  id?: string;
};

export type Startup = {
  id: string;
  title: string;
  initials: string;
  domain: string | null;
  sector: Sector;
  city: CityKey;
  lng: number;
  lat: number;
  stage: Stage;
  raised: string | null;
  raisedShort: string | null;
  founded: number | null;
  about: string;
  status: string;
  careersUrl: string | null;
  ats: { provider: string; slug: string } | null;
  sources: string[];
  logo: string | null;
  featured: boolean;
};

export type Job = {
  id: string;
  title: string;
  startupId: string;
  fn: FunctionKey;
  type: JobType;
  mode: Mode;
  location: string;
  url: string;
  postedAt: string | null;
  daysAgo: number;
  featured: boolean;
};

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* Small, stable hash so each company keeps the same spot on the map. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

function cityKey(raw?: string | null): CityKey {
  const k = slugify(raw ?? "").replace(/-/g, "");
  if (!k || /unknown|unverified/.test(k)) return "colombia";
  const hit = (Object.keys(CITIES) as CityKey[]).find((c) => c !== "colombia" && (k.startsWith(c) || k.includes(c)));
  return hit ?? "colombia";
}
function stageOf(raw?: string | null, status?: string | null): Stage {
  const s = (raw ?? "").toLowerCase();
  if (status === "acquired" || s.includes("acqui")) return "Acquired";
  if (s.includes("public") || s.includes("ipo")) return "Public";
  if (s.includes("pre-seed") || s.includes("preseed") || s.includes("pre seed")) return "Pre-seed";
  if (s.includes("seed")) return "Seed";
  if (/series a\b/.test(s)) return "Series A";
  if (/series b\b/.test(s)) return "Series B";
  if (/series [c-h]\b|growth|late|pre-ipo/.test(s)) return "Series C+";
  if (s.includes("bootstrap")) return "Bootstrapped";
  return "Unknown";
}
const sectorOf = (raw?: string | null): Sector => (SECTORS as readonly string[]).includes(raw ?? "") ? (raw as Sector) : "Other";
const known = (v?: string | null) => (v && !/^(unknown|n\/a|null|none|-)$/i.test(v.trim()) ? v.trim() : null);

/** "About US$86M Series D (total incl. …)" → "US$86M". */
function shortMoney(v: string | null) {
  if (!v) return null;
  const m = v.match(/(US\$|USD|COP|€|\$)\s?~?\s?[\d.,]+\s?(millones|million|mil|B|M|K)?/i);
  return m ? m[0].replace(/\s+/g, "").replace(/million|millones/i, "M").replace(/^USD/i, "US$") : v.length <= 14 ? v : null;
}

const initialsOf = (s: string) => {
  const words = s.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : s.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2)).toUpperCase();
};

export const STARTUPS: Startup[] = (companiesJson as RawCompany[])
  .filter((c) => c.status !== "shut down")
  .map((c) => {
    const id = c.id ?? slugify(c.name);
    const city = cityKey(c.city);
    const base = CITIES[city];
    const founded = Number(c.founded);
    return {
      id,
      title: c.name,
      initials: initialsOf(c.name),
      domain: known(c.domain),
      sector: sectorOf(c.sector),
      city,
      lng: base.lng + (hash(id) - 0.5) * 0.08,
      lat: base.lat + (hash(id + "lat") - 0.5) * 0.08,
      stage: stageOf(c.stage, c.status),
      raised: known(c.raised),
      raisedShort: shortMoney(known(c.raised)),
      founded: Number.isFinite(founded) && founded > 1900 ? founded : null,
      about: known(c.about) ?? "",
      status: c.status ?? "unknown",
      careersUrl: known(c.careersUrl),
      ats: c.ats ?? null,
      sources: c.sources ?? [],
      logo: LOGOS[id] ?? null,
      featured: false,
    };
  });

export const SYNCED_AT: string | null = (jobsJson as { syncedAt: string | null }).syncedAt;
const syncTime = SYNCED_AT ? Date.parse(SYNCED_AT) : 0;
const startupIds = new Set(STARTUPS.map((s) => s.id));

export const JOBS: Job[] = (jobsJson as { jobs: (Omit<Job, "startupId" | "daysAgo" | "featured"> & { companyId: string })[] }).jobs
  .filter((j) => startupIds.has(j.companyId))
  .map((j) => ({
    ...j,
    startupId: j.companyId,
    daysAgo: j.postedAt && syncTime ? Math.max(0, Math.floor((syncTime - Date.parse(j.postedAt)) / 86400000)) : 99,
    featured: false,
  }));

const byStartup = new Map<string, Job[]>();
for (const j of JOBS) byStartup.set(j.startupId, [...(byStartup.get(j.startupId) ?? []), j]);

export const startupById = (id: string) => STARTUPS.find((s) => s.id === id);
export const jobById = (id: string) => JOBS.find((j) => j.id === id);
export const jobsFor = (startupId: string) => byStartup.get(startupId) ?? [];
export const fnLabel = (k: FunctionKey) => FUNCTIONS.find((f) => f.key === k)?.label ?? k;

export function posted(daysAgo: number) {
  if (daysAgo >= 99) return "Open now";
  if (daysAgo === 0) return "Posted today";
  if (daysAgo === 1) return "Posted yesterday";
  if (daysAgo < 7) return `Posted ${daysAgo} days ago`;
  if (daysAgo < 14) return "Posted 1 week ago";
  if (daysAgo < 60) return `Posted ${Math.floor(daysAgo / 7)} weeks ago`;
  return `Posted ${Math.floor(daysAgo / 30)} months ago`;
}

export const NEW_THIS_WEEK = JOBS.filter((j) => j.daysAgo < 7).length;
export const HIRING_STARTUPS = byStartup.size;
/** Companies to show first when nothing is featured: the ones hiring the most. */
export const TOP_HIRING = [...STARTUPS].sort((a, b) => jobsFor(b.id).length - jobsFor(a.id).length);
