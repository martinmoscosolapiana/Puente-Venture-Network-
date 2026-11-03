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

/* ---------- Shared vocabularies ---------- */

export type MemberType = "startup" | "investor" | "incubator";
export type Sector = "agritech" | "fintech" | "logistics" | "health" | "edtech" | "climate" | "industrial_ai" | "saas" | "ecommerce";
export type Stage = "pre-seed" | "seed" | "series-a" | "series-b-plus";
export type BusinessModel = "b2b" | "b2c" | "b2b2c" | "marketplace";
export type Market = "colombia" | "latam" | "us" | "europe" | "global";
export type RevenueBand = "none" | "lt100k" | "100k-1m" | "1m-5m" | "5m-plus";
export type FundingSource = "local" | "regional" | "foreign" | "none";
export type Want = "investors" | "mentors" | "hires" | "customers" | "accelerator";
/** Colombian regions, plus "abroad" for investors based outside Colombia. */
export type Region = "caribbean" | "andean" | "pacific" | "antioquia" | "coffee" | "santanderes" | "bogota" | "abroad";
export type InvestorKind = "vc_fund" | "corporate_vc" | "angel" | "angel_network" | "family_office" | "mentor_only";
export type LeadFollow = "lead" | "follow" | "both";
export type Currency = "USD" | "COP";
export type ProgrammeType = "incubator" | "accelerator" | "venture_studio";
export type ProgrammeFormat = "remote" | "in_person" | "hybrid";

export interface Contact {
  email: string;
  phone?: string;
  linkedin?: string;
}

export interface Consent {
  /** Version of the data policy accepted (see /privacidad). */
  policyVersion: string;
  consentedAt: string;
  /** Optional public fields the member agreed to show. Anything not listed stays members-only. */
  publicFields: string[];
}

/*
 * Field visibility
 *   public   anyone, logged in or not
 *   members  logged-in, verified members only (served by /api/directory)
 *   admin    the review team only (lives in private/ and never leaves the server)
 *
 * A member record below holds public and members-only fields plus contact and consent.
 * Admin-only vetting data lives in Application, not here.
 */

/* ---------- Startup ---------- */

export interface Founder {
  name: string;
  role: string;
  linkedin: string;
  fullTime: boolean;
  diaspora: boolean;
}

export type LogoShape = "circle" | "wave" | "triangle" | "grid" | "steps" | "ring" | "diamond" | "arch" | "hex" | "bars" | "sun" | "crescent";

/** A generated identity: original SVG mark and cover in the company's own colours. Never a real logo. */
export interface Brand {
  primary: string;
  secondary: string;
  shape: LogoShape;
}

export interface Metric {
  value: string;
  label: Bilingual;
}

export interface TimelineEvent {
  /** "2025-03" */
  date: string;
  text: Bilingual;
}

export interface StartupRecord {
  id: string;
  type: "startup";
  sample: true;
  brand: Brand;
  // public (always)
  name: string;
  city: string;
  department: string;
  hqCountry: string | null;
  district: string;
  /** Matches a feature id in districts.geojson when the city has district boundaries. */
  districtId: string | null;
  region: Region;
  lat: number;
  lng: number;
  sector: Sector;
  businessModel: BusinessModel;
  stage: Stage;
  focusMarkets: Market[];
  verifiedAt: string | null;
  closed: boolean;
  // public if listed in consent.publicFields
  website: string;
  description: Bilingual;
  traction: Bilingual;
  teamSize: number;
  founded: number;
  raising: boolean;
  acceleratorAlumni: string[];
  // members only
  members: {
    revenueBand: RevenueBand;
    monthlyUsers: number | null;
    teamInColombiaPct: number;
    fundingRaisedUSD: number | null;
    fundingFrom: FundingSource[];
    roundSizeUSD: number | null;
    useOfFunds: Bilingual | null;
    founders: Founder[];
    womenLed: boolean;
    wants: Want[];
    /** The one number shown large on the card. */
    highlight: Bilingual;
    metrics: Metric[];
    timeline: TimelineEvent[];
  };
  contact: Contact;
  consent: Consent;
}

/** Fields a startup may choose to make public. */
export const STARTUP_OPTIONAL_PUBLIC = ["website", "description", "traction", "teamSize", "founded", "raising", "acceleratorAlumni"] as const;

/* ---------- Investor & mentor ---------- */

export interface InvestmentExample {
  name: string;
  sector: Sector;
  stage: Stage;
  region: Region;
}

export interface InvestorRecord {
  id: string;
  type: "investor";
  sample: true;
  /** Demo-only profile of a real firm (not a member, never verified). Shown with a text badge, never a logo. */
  demoProfile?: true;
  badgeText?: string;
  // public
  name: string;
  organisation: string | null;
  website: string | null;
  kind: InvestorKind;
  invests: boolean;
  mentors: boolean;
  diaspora: boolean;
  city: string;
  country: string;
  /** For diaspora members: their home city in Colombia (where the map pin sits). */
  homeCity: string | null;
  region: Region;
  lat: number;
  lng: number;
  thesis: Bilingual;
  stages: Stage[];
  sectors: Sector[];
  focusMarkets: Market[];
  mentoringAreas: string[];
  languages: string[];
  verifiedAt: string | null;
  closed: boolean;
  // members only
  members: {
    cheque: { min: number; max: number; currency: Currency } | null;
    leadFollow: LeadFollow | null;
    currentlyInvesting: boolean | null;
    investmentsCount: number | null;
    examples: InvestmentExample[];
    hoursPerMonth: number | null;
    availability: Bilingual | null;
    helpBeyondMoney: Bilingual;
  };
  contact: Contact;
  consent: Consent;
}

/* ---------- Incubator / accelerator ---------- */

export interface IncubatorRecord {
  id: string;
  type: "incubator";
  sample: true;
  // public
  name: string;
  website: string;
  city: string;
  department: string;
  region: Region;
  lat: number;
  lng: number;
  programmeType: ProgrammeType;
  description: Bilingual;
  sectorFocus: Sector[];
  stageFocus: Stage[];
  format: ProgrammeFormat;
  equityPct: number;
  fundingUSD: number | null;
  costToFoundersUSD: number;
  cohortSize: number;
  nextDeadline: string | null;
  programmeDates: string;
  cohortsCompleted: number;
  alumniUrl: string;
  outcomeStat: Bilingual;
  verifiedAt: string | null;
  closed: boolean;
  // members only
  contact: Contact;
  consent: Consent;
}

export type MemberRecord = StartupRecord | InvestorRecord | IncubatorRecord;

/* ---------- Projections sent to the browser ---------- */

type StartupPublicCore = Omit<StartupRecord, "members" | "contact" | "consent" | (typeof STARTUP_OPTIONAL_PUBLIC)[number]>;
export type StartupPublic = StartupPublicCore & Partial<Pick<StartupRecord, (typeof STARTUP_OPTIONAL_PUBLIC)[number]>>;
export type InvestorPublic = Omit<InvestorRecord, "members" | "contact" | "consent">;
export type IncubatorPublic = Omit<IncubatorRecord, "contact" | "consent">;
export type MemberPublic = StartupPublic | InvestorPublic | IncubatorPublic;

export type StartupMemberView = Omit<StartupRecord, "consent">;
export type InvestorMemberView = Omit<InvestorRecord, "consent">;
export type IncubatorMemberView = Omit<IncubatorRecord, "consent">;
export type MemberView = StartupMemberView | InvestorMemberView | IncubatorMemberView;

export interface Directory {
  startups: StartupMemberView[];
  investors: InvestorMemberView[];
  incubators: IncubatorMemberView[];
}

export interface PublicDirectory {
  startups: StartupPublic[];
  investors: InvestorPublic[];
  incubators: IncubatorPublic[];
}

/* ---------- Applications and vetting (admin only) ---------- */

export type ApplicationStatus = "new" | "in_review" | "call_booked" | "approved" | "rejected" | "paused" | "reverify_due";

export interface CriterionScore {
  score: number | null;
  reason: string;
}

export interface Vetting {
  mustPass: Record<string, boolean | null>;
  scores: Record<string, CriterionScore>;
  redFlags: Record<string, boolean>;
  redFlagNote: string;
  call: Record<string, boolean>;
  callDate: string | null;
  verifiedBy: string | null;
  tags: string[];
  notes: string;
  decision: { outcome: "admit" | "reject" | "pause" | null; reason: string; decidedAt: string | null; decidedBy: string | null };
}

export interface Application {
  id: string;
  type: MemberType;
  status: ApplicationStatus;
  submittedAt: string;
  /** Set once the applicant is a member. */
  memberId: string | null;
  /** The form as submitted, including character answers and contact details. */
  payload: Record<string, unknown>;
  /** Stored path of the uploaded legal registration, if any. */
  upload: string | null;
  vetting: Vetting;
  sample?: true;
}

/* ---------- Demo matching ---------- */

export interface MatchReason {
  /** Key under app.reasons in the locale files. */
  key: string;
  /** Placeholders. sector, stage and region values are translated when shown. */
  vars: Record<string, string | number>;
}

export interface Match {
  member: InvestorMemberView;
  score: number;
  reasons: MatchReason[];
}

/* ---------- Programmes and the Home feed ---------- */

/** A programme deadline. Real ones go in data/programmes.json with a source URL; only "verified" ones are shown. */
export interface Programme {
  name: string;
  type: "incubator" | "accelerator" | "venture_studio" | "grant" | "competition";
  /** "2026-11-20" */
  deadline: string;
  url: string;
  status: "verified" | "to_verify";
}

export type FeedKind = "memberRound" | "deal" | "deadline" | "newMember" | "event";
export type FeedFilter = "all" | "rounds" | "deadlines" | "members" | "events";

export interface FeedItem {
  id: string;
  kind: FeedKind;
  title: string;
  detail: string;
  /** For sorting and display: "2026-10-22", or "2026-12" for month-only events. */
  date: string;
  href: string;
  external?: boolean;
  /** Fictional sample content (tagged "Sample"). Real deals are never samples. */
  sample: boolean;
  planned?: boolean;
}
