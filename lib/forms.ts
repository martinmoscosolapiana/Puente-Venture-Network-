import type { MemberType } from "@/types";
import { CHARACTER_WORD_LIMIT, countWords, isCompanyEmail } from "./vetting";

/*
 * The application forms, as data shared by the browser (to render and pre-check) and the
 * server (to validate). Labels are keys under form.* in the locale files.
 */

export type FieldKind = "text" | "email" | "url" | "number" | "textarea" | "select" | "multi" | "yesno" | "file" | "founders" | "character";

export interface FieldDef {
  name: string;
  kind: FieldKind;
  required?: boolean;
  /** Option values; labels come from the locale file under `optionsKey`. */
  options?: readonly string[];
  optionsKey?: string;
  /** Show only when another field has a given value. */
  showIf?: { field: string; equals: string };
  placeholder?: string;
}

export interface SectionDef {
  key: string;
  fields: FieldDef[];
}

const SECTORS = ["agritech", "fintech", "logistics", "health", "edtech", "climate", "saas", "ecommerce"];
const STAGES = ["pre-seed", "seed", "series-a", "series-b-plus"];
const MARKETS = ["colombia", "latam", "us", "europe", "global"];

export const CHARACTER_QUESTIONS: Record<MemberType, string[]> = {
  startup: ["character1", "character2", "character3", "character4"],
  investor: ["character1", "character2"],
  incubator: [],
};

export const FORMS: Record<MemberType, SectionDef[]> = {
  startup: [
    {
      key: "company",
      fields: [
        { name: "companyName", kind: "text", required: true },
        { name: "website", kind: "url", required: true },
        { name: "legalNumber", kind: "text", required: true, placeholder: "NIT 900.000.000-0" },
        { name: "legalUpload", kind: "file" },
        { name: "founded", kind: "number", required: true },
        { name: "city", kind: "text", required: true },
        { name: "department", kind: "text", required: true },
        { name: "hqCountry", kind: "text" },
        { name: "sector", kind: "select", required: true, options: SECTORS, optionsKey: "sectors" },
        { name: "businessModel", kind: "select", required: true, options: ["b2b", "b2c", "b2b2c", "marketplace"], optionsKey: "businessModels" },
        { name: "stage", kind: "select", required: true, options: STAGES, optionsKey: "stages" },
        { name: "focusMarkets", kind: "multi", required: true, options: MARKETS, optionsKey: "markets" },
        { name: "regulated", kind: "yesno", required: true },
      ],
    },
    {
      key: "traction",
      fields: [
        { name: "teamSize", kind: "number", required: true },
        { name: "teamInColombiaPct", kind: "number", required: true },
        { name: "revenueBand", kind: "select", required: true, options: ["none", "lt100k", "100k-1m", "1m-5m", "5m-plus"], optionsKey: "revenueBands" },
        { name: "monthlyUsers", kind: "number" },
        { name: "fundingRaisedUSD", kind: "number" },
        { name: "fundingFrom", kind: "multi", required: true, options: ["local", "regional", "foreign", "none"], optionsKey: "fundingSources" },
        { name: "raising", kind: "yesno", required: true },
        { name: "roundSizeUSD", kind: "number", showIf: { field: "raising", equals: "yes" } },
        { name: "useOfFunds", kind: "textarea", showIf: { field: "raising", equals: "yes" } },
        { name: "accelerators", kind: "text" },
      ],
    },
    {
      key: "team",
      fields: [
        { name: "contactName", kind: "text", required: true },
        { name: "email", kind: "email", required: true },
        { name: "founders", kind: "founders", required: true },
        { name: "womenLed", kind: "yesno" },
        { name: "wants", kind: "multi", required: true, options: ["investors", "mentors", "hires", "customers", "accelerator"], optionsKey: "wants" },
      ],
    },
    { key: "character", fields: CHARACTER_QUESTIONS.startup.map((name) => ({ name, kind: "character" as const, required: true })) },
  ],
  investor: [
    {
      key: "about",
      fields: [
        { name: "name", kind: "text", required: true },
        { name: "organisation", kind: "text" },
        { name: "website", kind: "url" },
        { name: "linkedin", kind: "url", required: true },
        { name: "email", kind: "email", required: true },
        { name: "kind", kind: "select", required: true, options: ["vc_fund", "corporate_vc", "angel", "angel_network", "family_office", "mentor_only"], optionsKey: "investorKinds" },
        { name: "invests", kind: "yesno", required: true },
        { name: "mentors", kind: "yesno", required: true },
        { name: "diaspora", kind: "yesno", required: true },
        { name: "city", kind: "text", required: true },
        { name: "country", kind: "text", required: true },
      ],
    },
    {
      key: "investing",
      fields: [
        { name: "chequeCurrency", kind: "select", required: true, options: ["USD", "COP"], showIf: { field: "invests", equals: "yes" } },
        { name: "chequeMin", kind: "number", required: true, showIf: { field: "invests", equals: "yes" } },
        { name: "chequeMax", kind: "number", required: true, showIf: { field: "invests", equals: "yes" } },
        { name: "stages", kind: "multi", required: true, options: STAGES, optionsKey: "stages", showIf: { field: "invests", equals: "yes" } },
        { name: "sectors", kind: "multi", required: true, options: SECTORS, optionsKey: "sectors", showIf: { field: "invests", equals: "yes" } },
        { name: "focusMarkets", kind: "multi", required: true, options: MARKETS, optionsKey: "markets", showIf: { field: "invests", equals: "yes" } },
        { name: "leadFollow", kind: "select", required: true, options: ["lead", "follow", "both"], optionsKey: "leadFollow", showIf: { field: "invests", equals: "yes" } },
        { name: "currentlyInvesting", kind: "yesno", required: true, showIf: { field: "invests", equals: "yes" } },
        { name: "investmentsCount", kind: "number", required: true, showIf: { field: "invests", equals: "yes" } },
        { name: "examples", kind: "textarea", required: true, showIf: { field: "invests", equals: "yes" } },
      ],
    },
    {
      key: "mentoring",
      fields: [
        { name: "mentoringAreas", kind: "text", required: true, showIf: { field: "mentors", equals: "yes" } },
        { name: "hoursPerMonth", kind: "number", required: true, showIf: { field: "mentors", equals: "yes" } },
        { name: "languages", kind: "text", required: true, showIf: { field: "mentors", equals: "yes" } },
        { name: "helpBeyondMoney", kind: "textarea", required: true },
      ],
    },
    { key: "character", fields: CHARACTER_QUESTIONS.investor.map((name) => ({ name, kind: "character" as const, required: true })) },
  ],
  incubator: [
    {
      key: "programme",
      fields: [
        { name: "name", kind: "text", required: true },
        { name: "website", kind: "url", required: true },
        { name: "email", kind: "email", required: true },
        { name: "city", kind: "text", required: true },
        { name: "programmeType", kind: "select", required: true, options: ["incubator", "accelerator", "venture_studio"], optionsKey: "programmeTypes" },
        { name: "sectorFocus", kind: "multi", required: true, options: SECTORS, optionsKey: "sectors" },
        { name: "stageFocus", kind: "multi", required: true, options: STAGES, optionsKey: "stages" },
        { name: "format", kind: "select", required: true, options: ["remote", "in_person", "hybrid"], optionsKey: "formats" },
      ],
    },
    {
      key: "terms",
      fields: [
        { name: "equityPct", kind: "number", required: true },
        { name: "fundingUSD", kind: "number", required: true },
        { name: "costToFoundersUSD", kind: "number", required: true },
        { name: "cohortSize", kind: "number", required: true },
        { name: "nextDeadline", kind: "text", placeholder: "2027-01-31" },
        { name: "programmeDates", kind: "text", required: true },
      ],
    },
    {
      key: "trackRecord",
      fields: [
        { name: "cohortsCompleted", kind: "number", required: true },
        { name: "alumniUrl", kind: "url", required: true },
        { name: "outcomeStat", kind: "text", required: true },
      ],
    },
  ],
};

export interface FounderInput {
  name: string;
  role: string;
  linkedin: string;
  fullTime: boolean;
  diaspora: boolean;
}

export type FormValues = Record<string, string | string[] | FounderInput[]>;

const visible = (f: FieldDef, v: FormValues) => !f.showIf || v[f.showIf.field] === f.showIf.equals;

/** Returns field name → error key. Empty means valid. Runs in the browser and again on the server. */
export function validate(type: MemberType, v: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const section of FORMS[type]) {
    for (const f of section.fields) {
      if (!visible(f, v) || f.kind === "file") continue;
      const val = v[f.name];
      const empty = val == null || (Array.isArray(val) ? val.length === 0 : String(val).trim() === "");
      if (f.required && empty) {
        errors[f.name] = "required";
        continue;
      }
      if (empty) continue;
      if (f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val))) errors[f.name] = "email";
      if (f.kind === "url" && !/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/.test(String(val))) errors[f.name] = "url";
      if (f.kind === "number" && Number.isNaN(Number(val))) errors[f.name] = "number";
      if (f.kind === "character" && countWords(String(val)) > CHARACTER_WORD_LIMIT) errors[f.name] = "tooLong";
      if (f.kind === "founders") {
        const list = val as FounderInput[];
        if (!list.some((x) => x.name.trim() && x.role.trim() && x.linkedin.trim())) errors[f.name] = "founders";
      }
      if (f.options && f.kind === "select" && !f.options.includes(String(val))) errors[f.name] = "required";
    }
  }
  if (type === "investor" && v.invests === "yes" && Number(v.chequeMin) > Number(v.chequeMax)) errors.chequeMax = "range";
  if (type === "incubator" && Number(v.cohortsCompleted) < 1) errors.cohortsCompleted = "cohort";
  if (v.consentPolicy !== "yes") errors.consentPolicy = "consent";
  if (v.consentPublic !== "yes") errors.consentPublic = "consent";
  return errors;
}

/** Warnings shown to the applicant but not blocking (the reviewer decides). */
export function warnings(type: MemberType, v: FormValues): Record<string, string> {
  const w: Record<string, string> = {};
  if (type === "startup" && typeof v.email === "string" && v.email.includes("@") && !isCompanyEmail(v.email)) w.email = "personalEmail";
  return w;
}
