import type { MemberType, Vetting } from "@/types";

/*
 * Vetting rules for each member type, as data. The admin review screen renders these,
 * and decide() applies the admission rule. Labels are keys under admin.* in the locale files.
 */

export const RE_VERIFY_MONTHS = 12;
export const SCORE_MAX = 5;

export interface Criterion {
  key: string;
  /** Required minimum for this criterion, on top of the total. */
  min?: number;
}

export interface VettingRules {
  mustPass: string[];
  criteria: Criterion[];
  /** Admit when the total is at least this (null: no score, must-pass and red flags only). */
  admitAt: number | null;
  redFlags: string[];
  call: string[];
}

export const RULES: Record<MemberType, VettingRules> = {
  startup: {
    mustPass: ["registered", "operating", "colombianLink", "founderAuthorised", "companyEmail", "consent", "licensed"],
    criteria: [
      { key: "traction", min: 2 },
      { key: "team", min: 2 },
      { key: "market" },
      { key: "validation" },
      { key: "momentum" },
      { key: "localImpact" },
      { key: "character", min: 2 },
    ],
    admitAt: 21,
    redFlags: ["guaranteedReturns", "retailSchemes", "noProduct", "factsMismatch", "anonymous", "negativeNews"],
    call: ["identity", "productShown", "customers", "teamLocation", "wants", "publicFields"],
  },
  investor: {
    mustPass: ["identity", "trackOrFund", "chequeStated", "consent"],
    criteria: [{ key: "trackRecord" }, { key: "relevance" }, { key: "valueAdd" }, { key: "character" }],
    admitAt: 10,
    redFlags: ["unauthorisedRaising", "feesForFunding", "inconsistentRecord"],
    call: ["identity", "publicFields"],
  },
  incubator: {
    mustPass: ["legalEntity", "completedCohort", "termsStated", "consent"],
    criteria: [],
    admitAt: null,
    redFlags: ["feesNoTrackRecord"],
    call: ["identity", "publicFields"],
  },
};

/** Must-pass items that don't apply in some cases (e.g. licensing only for regulated fintechs). */
export const OPTIONAL_MUST_PASS = new Set(["licensed"]);

export interface Decision {
  total: number;
  max: number;
  scored: number;
  mustPassFailed: string[];
  mustPassPending: string[];
  belowMinimum: string[];
  redFlags: string[];
  /** "admit" only when every rule passes; "reject" on a failed rule; "incomplete" while anything is unscored. */
  suggestion: "admit" | "reject" | "incomplete";
}

export function decide(type: MemberType, v: Vetting): Decision {
  const rules = RULES[type];
  const mustPassFailed = rules.mustPass.filter((k) => v.mustPass[k] === false && !OPTIONAL_MUST_PASS.has(k));
  const mustPassPending = rules.mustPass.filter((k) => v.mustPass[k] == null && !OPTIONAL_MUST_PASS.has(k));
  // A regulated-activity check that was marked "no" is a failure; left blank, it doesn't apply.
  if (v.mustPass.licensed === false) mustPassFailed.push("licensed");

  const scores = rules.criteria.map((c) => ({ c, s: v.scores[c.key]?.score ?? null }));
  const scored = scores.filter((x) => x.s != null).length;
  const total = scores.reduce((sum, x) => sum + (x.s ?? 0), 0);
  const belowMinimum = scores.filter((x) => x.c.min != null && x.s != null && x.s < x.c.min).map((x) => x.c.key);
  const redFlags = rules.redFlags.filter((k) => v.redFlags[k]);

  let suggestion: Decision["suggestion"];
  if (mustPassFailed.length || redFlags.length || belowMinimum.length) suggestion = "reject";
  else if (mustPassPending.length || scored < rules.criteria.length) suggestion = "incomplete";
  else suggestion = rules.admitAt == null || total >= rules.admitAt ? "admit" : "reject";

  return { total, max: rules.criteria.length * SCORE_MAX, scored, mustPassFailed, mustPassPending, belowMinimum, redFlags, suggestion };
}

export function emptyVetting(type: MemberType): Vetting {
  const r = RULES[type];
  return {
    mustPass: Object.fromEntries(r.mustPass.map((k) => [k, null])),
    scores: Object.fromEntries(r.criteria.map((c) => [c.key, { score: null, reason: "" }])),
    redFlags: Object.fromEntries(r.redFlags.map((k) => [k, false])),
    redFlagNote: "",
    call: Object.fromEntries(r.call.map((k) => [k, false])),
    callDate: null,
    verifiedBy: null,
    tags: [],
    notes: "",
    decision: { outcome: null, reason: "", decidedAt: null, decidedBy: null },
  };
}

/** Date the member must be re-verified by. */
export function reverifyBy(verifiedAt: string) {
  const d = new Date(`${verifiedAt}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + RE_VERIFY_MONTHS);
  return d.toISOString().slice(0, 10);
}

export function isVerificationCurrent(verifiedAt: string | null, today = new Date()) {
  return !!verifiedAt && reverifyBy(verifiedAt) >= today.toISOString().slice(0, 10);
}

/** Email providers that don't count as a company domain. */
export const PERSONAL_EMAIL_DOMAINS = [
  "gmail.com", "googlemail.com", "hotmail.com", "hotmail.es", "outlook.com", "outlook.es", "live.com",
  "yahoo.com", "yahoo.es", "icloud.com", "me.com", "aol.com", "proton.me", "protonmail.com", "gmx.com",
  // Invented free-mail domain used by the sample data in place of a real provider.
  "freemail.example",
];

export function isCompanyEmail(email: string) {
  const domain = email.trim().toLowerCase().split("@")[1];
  return !!domain && !PERSONAL_EMAIL_DOMAINS.includes(domain);
}

export const CHARACTER_WORD_LIMIT = 150;
export const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
