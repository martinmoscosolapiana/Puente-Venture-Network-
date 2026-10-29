import type { Feature, FeatureCollection, LineString, MultiPolygon, Polygon } from "geojson";
import districtsJson from "@/data/districts.geojson";
import type { InvestorPublic, StartupPublic } from "@/types";
import { verifiedDeals } from "./data";

export type DistrictProps = { id: string; name: string; officialName: string; city: string; osmId: string };
export type DistrictFC = FeatureCollection<Polygon | MultiPolygon, DistrictProps>;

export const districts = districtsJson as unknown as DistrictFC;

/** A gently curved line between two points, as coordinates. */
export function arcCoords(a: [number, number], b: [number, number], steps = 48, bend = 0.18): [number, number][] {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
  });
}

type Line = Feature<LineString, { investor: string; startup: string }>;

/**
 * Sample connections from public fields only: each investing member linked to each startup
 * in a sector and stage it invests in. Shown as "investor coverage" and labelled as sample data.
 */
export function coverageLines(investors: InvestorPublic[], startups: StartupPublic[]): Line[] {
  return investors
    .filter((inv) => inv.invests)
    .flatMap((inv) =>
      startups
        .filter((s) => inv.sectors.includes(s.sector) && inv.stages.includes(s.stage) && s.city !== (inv.homeCity ?? inv.city))
        .map((s) => ({
          type: "Feature" as const,
          properties: { investor: inv.id, startup: s.id },
          geometry: { type: "LineString" as const, coordinates: arcCoords([inv.lng, inv.lat], [s.lng, s.lat]) },
        })),
    );
}

/** Lines drawn up to `progress` (0–1), for the drawing animation. */
export function linesAtProgress(lines: Line[], progress: number): FeatureCollection<LineString> {
  const p = Math.max(0, Math.min(1, progress));
  return {
    type: "FeatureCollection",
    features: lines
      .map((f, i) => {
        // Stagger: each line starts a little after the previous one.
        const start = (i / lines.length) * 0.5;
        const local = Math.max(0, Math.min(1, (p - start) / 0.5));
        const coords = f.geometry.coordinates;
        const n = Math.max(2, Math.round(local * coords.length));
        return local <= 0 ? null : { ...f, geometry: { ...f.geometry, coordinates: coords.slice(0, n) } };
      })
      .filter((f): f is Line => f !== null),
  };
}

export type GapCategory = "gap" | "capital" | "none";

/**
 * Gap view. For each district: startups on the map (sample startups plus verified deals located there)
 * against disclosed capital in verified deals. Computed only from what the map holds.
 */
export function gapDistricts(startups: StartupPublic[]) {
  return {
    ...districts,
    features: districts.features.map((f) => {
      const { id, name } = f.properties;
      const sampleCount = startups.filter((s) => s.districtId === id).length;
      const deals = verifiedDeals.filter((d) => d.district === id || d.district === name);
      const dealStartups = new Set(deals.map((d) => d.startup)).size;
      const capital = deals.reduce((sum, d) => sum + (d.amountUSD ?? 0), 0);
      const count = sampleCount + dealStartups;
      const category: GapCategory = capital > 0 ? "capital" : count > 0 ? "gap" : "none";
      return { ...f, properties: { ...f.properties, startups: count, capital, category } };
    }),
  };
}
