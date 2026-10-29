import type { InvestorMemberView, Match, MatchReason, Region, StartupMemberView } from "@/types";
import { toUSD } from "./config";
import { compactUSD } from "./format";

/*
 * Demo matching. A transparent, rule-based stand-in for the matching model:
 * every point a match earns comes with the reason that earned it. Runs on members-only data.
 */

/** Regions an investor already knows: home region plus the regions of its past investments. */
export function coverageRegions(inv: InvestorMemberView): Region[] {
  return Array.from(new Set([inv.region, ...inv.members.examples.map((e) => e.region)]));
}

function chequeUSD(inv: InvestorMemberView) {
  const c = inv.members.cheque;
  return c ? ([toUSD(c.min, c.currency), toUSD(c.max, c.currency)] as [number, number]) : null;
}

export function scoreForStartup(s: StartupMemberView, inv: InvestorMemberView): Match {
  const reasons: MatchReason[] = [];
  let score = 0;

  const track = inv.invests ? inv.members.examples.filter((p) => p.sector === s.sector && p.stage === s.stage).length : 0;
  if (track > 0) {
    score += Math.min(track, 3) * 5;
    reasons.push({ key: track === 1 ? "trackRecordOne" : "trackRecord", vars: { n: track, sector: s.sector, stage: s.stage } });
  }

  if (inv.diaspora && inv.homeCity === s.city) {
    score += 30;
    reasons.push({ key: "mentorHome", vars: { city: s.city } });
  } else if (coverageRegions(inv).includes(s.region)) {
    score += 25;
    reasons.push({ key: "regionCover", vars: { region: s.region } });
  }

  if (inv.sectors.includes(s.sector)) {
    score += 30;
    if (inv.mentors && inv.mentoringAreas.length) reasons.push({ key: "mentorExpertise", vars: { expertise: inv.mentoringAreas.join(", ") } });
    else if (track === 0) reasons.push({ key: "sectorFocus", vars: { sector: s.sector } });
  }

  if (inv.invests && inv.stages.includes(s.stage)) {
    score += 15;
    if (track === 0 && !inv.mentors) reasons.push({ key: "stageFit", vars: { stage: s.stage } });
  }

  const cheque = chequeUSD(inv);
  const round = s.members.roundSizeUSD;
  // A cheque fits when it can take a meaningful part (at least 5%) of the round without exceeding it.
  if (cheque && round && cheque[0] <= round && cheque[1] >= round * 0.05) {
    score += 10;
    reasons.push({ key: "chequeFit", vars: { min: compactUSD(cheque[0], "en"), max: compactUSD(cheque[1], "en") } });
  }

  if (inv.mentors) {
    score += 5;
    reasons.push({ key: "offersMentoring", vars: { availabilityId: inv.id } });
  }

  return { member: inv, score, reasons };
}

/** Ranked investors and mentors for a founder. Weak matches are left out. */
export function matchesForStartup(s: StartupMemberView, investors: InvestorMemberView[], minScore = 40): Match[] {
  return investors
    .map((i) => scoreForStartup(s, i))
    .filter((m) => m.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

/** For the investor view: startups, flagged when they sit outside the investor's usual regions. */
export function startupsForInvestor(inv: InvestorMemberView, startups: StartupMemberView[]) {
  const known = coverageRegions(inv);
  return startups
    .map((s) => {
      const outside = !known.includes(s.region);
      const reasons: MatchReason[] = [];
      let score = 0;
      if (outside) reasons.push({ key: "outsideRegion", vars: { region: s.region } });
      if (inv.sectors.includes(s.sector)) {
        score += 30;
        reasons.push({ key: "sectorCore", vars: { sector: s.sector } });
      }
      if (inv.stages.includes(s.stage)) {
        score += 15;
        reasons.push({ key: "stageMatch", vars: { stage: s.stage } });
      }
      return { startup: s, outside, score, reasons };
    })
    .sort((a, b) => Number(b.outside) - Number(a.outside) || b.score - a.score);
}
