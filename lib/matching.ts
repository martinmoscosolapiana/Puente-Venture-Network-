import type { DiasporaMember, InvestorMember, Match, MatchReason, StartupMember } from "@/types";
import { diaspora, investors, startups } from "./data";
import { compactUSD } from "./format";

/*
 * Demo matching. A transparent, rule-based stand-in for the matching model:
 * every point a match earns comes with the reason that earned it.
 */

const overlaps = (a: [number, number], b: [number, number]) => a[0] <= b[1] && b[0] <= a[1];

export function scoreInvestorForStartup(s: StartupMember, inv: InvestorMember): Match {
  const reasons: MatchReason[] = [];
  let score = 0;

  const track = inv.pastInvestments.filter((p) => p.sector === s.sector && p.stage === s.stage).length;
  if (track > 0) {
    score += Math.min(track, 3) * 5;
    reasons.push({ key: track === 1 ? "trackRecordOne" : "trackRecord", vars: { n: track, sector: s.sector, stage: s.stage } });
  }
  if (inv.regions.includes(s.region)) {
    score += 25;
    reasons.push({ key: "regionCover", vars: { region: s.region } });
  }
  if (inv.sectors.includes(s.sector)) {
    score += 30;
    if (track === 0) reasons.push({ key: "sectorFocus", vars: { sector: s.sector } });
  }
  if (inv.stages.includes(s.stage)) {
    score += 15;
    if (track === 0) reasons.push({ key: "stageFit", vars: { stage: s.stage } });
  }
  if (s.raising.targetUSD && overlaps(inv.chequeUSD, s.raising.targetUSD)) {
    score += 10;
    reasons.push({ key: "chequeFit", vars: { min: compactUSD(inv.chequeUSD[0], "en"), max: compactUSD(inv.chequeUSD[1], "en") } });
  }
  return { member: inv, score, reasons };
}

export function scoreMentorForStartup(s: StartupMember, d: DiasporaMember): Match {
  const reasons: MatchReason[] = [];
  let score = 0;

  if (d.homeCity === s.city) {
    score += 30;
    reasons.push({ key: "mentorHome", vars: { city: s.city } });
  } else if (d.homeRegion === s.region) {
    score += 20;
    reasons.push({ key: "mentorRegion", vars: { region: s.region } });
  }
  if (d.sectors.includes(s.sector)) {
    score += 30;
    reasons.push({ key: "mentorExpertise", vars: { expertiseId: d.id } });
  }
  if (d.offering.includes("angel")) {
    score += 15;
    reasons.push({ key: "offersAngel", vars: {} });
  }
  if (d.offering.includes("mentoring")) {
    score += 15;
    reasons.push({ key: "offersMentoring", vars: { availabilityId: d.id } });
  }
  return { member: d, score, reasons };
}

/** Ranked investors and diaspora mentors for a founder. Weak matches are left out. */
export function matchesForStartup(s: StartupMember, minScore = 40): Match[] {
  return [...investors.map((i) => scoreInvestorForStartup(s, i)), ...diaspora.map((d) => scoreMentorForStartup(s, d))]
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

/** For the investor view: verified startups, flagged when they sit outside the investor's usual regions. */
export function startupsForInvestor(inv: InvestorMember) {
  return startups
    .map((s) => {
      const outside = !inv.regions.includes(s.region);
      const verified = s.verification.team + s.verification.traction + s.verification.market;
      const reasons: MatchReason[] = [];
      let score = verified * 5;
      if (outside) reasons.push({ key: "outsideRegion", vars: { region: s.region } });
      if (inv.sectors.includes(s.sector)) {
        score += 30;
        reasons.push({ key: "sectorCore", vars: { sector: s.sector } });
      }
      if (inv.stages.includes(s.stage)) {
        score += 15;
        reasons.push({ key: "stageMatch", vars: { stage: s.stage } });
      }
      reasons.push({ key: "verified", vars: { score: verified } });
      return { startup: s, outside, verified, score, reasons };
    })
    .sort((a, b) => Number(b.outside) - Number(a.outside) || b.score - a.score);
}
