export type Locale = "en" | "es";

/** Text that exists in both site languages. */
export type Bilingual = Record<Locale, string>;

/* ---------- Public deal records (real companies, sourced) ---------- */

export type DealStatus = "verified" | "to_verify";

export interface Deal {
  id: string;
  startup: string;
  sector: string;
  city: string;
  district: string | null;
  lat: number | null;
  lng: number | null;
  /** "address", "district" or "city". At city precision the pin sits near the city centre. */
  locationPrecision: "address" | "district" | "city" | null;
  roundType: string | null;
  amountUSD: number | null;
  /** "2022-05-11", "2022-05" or "2022" */
  date: string | null;
  instrument: "equity" | "venture_debt" | "other" | null;
  leadInvestors: string[];
  investors: string[];
  sourceUrl: string | null;
  notes: string | null;
  /** Only "verified" deals are ever rendered. */
  status: DealStatus;
}

/* ---------- Members (fictional samples only) ---------- */

export type MemberType = "startup" | "investor" | "diaspora";
export type Sector = "agritech" | "fintech" | "logistics" | "health" | "edtech" | "climate";
export type Stage = "pre-seed" | "seed";
export type Region = "caribbean" | "andean" | "pacific" | "antioquia" | "coffee" | "santanderes" | "bogota";

interface MemberBase {
  id: string;
  type: MemberType;
  name: string;
  /** Every member in this file is fictional. Always true for now. */
  sample: true;
  contact: { email: string; phone?: string; linkedin?: string };
}

export interface StartupMember extends MemberBase {
  type: "startup";
  founder: string;
  description: Bilingual;
  sector: Sector;
  stage: Stage;
  city: string;
  district: string;
  /** Matches a feature id in districts.geojson when the city has district boundaries. */
  districtId: string | null;
  region: Region;
  lat: number;
  lng: number;
  founded: number;
  teamSize: number;
  traction: Bilingual;
  raising: { active: boolean; targetUSD: [number, number] | null };
  verification: { team: 1 | 2 | 3; traction: 1 | 2 | 3; market: 1 | 2 | 3; verifiedOn: string };
}

export interface SampleInvestment {
  name: string;
  sector: Sector;
  stage: Stage;
  region: Region;
}

export interface InvestorMember extends MemberBase {
  type: "investor";
  investorType: "seed_fund" | "angel_syndicate" | "corporate_vc" | "angel";
  thesis: Bilingual;
  stages: Stage[];
  chequeUSD: [number, number];
  sectors: Sector[];
  regions: Region[];
  city: string;
  lat: number;
  lng: number;
  pastInvestments: SampleInvestment[];
}

export interface DiasporaMember extends MemberBase {
  type: "diaspora";
  cityAbroad: string;
  countryAbroad: string;
  homeCity: string;
  homeRegion: Region;
  expertise: Bilingual;
  background: Bilingual;
  sectors: Sector[];
  offering: ("mentoring" | "angel" | "intros")[];
  chequeUSD: [number, number] | null;
  availability: Bilingual;
  /** Where the pin sits on the map of Colombia: the home city. */
  lat: number;
  lng: number;
}

export type Member = StartupMember | InvestorMember | DiasporaMember;

/* ---------- Demo matching ---------- */

export interface MatchReason {
  /** Key under app.reasons in the locale files. */
  key: string;
  /** Placeholders. sector, stage and region values are translated when shown. */
  vars: Record<string, string | number>;
}

export interface Match {
  member: InvestorMember | DiasporaMember | StartupMember;
  score: number;
  reasons: MatchReason[];
}
