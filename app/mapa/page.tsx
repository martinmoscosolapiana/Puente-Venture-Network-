import type { Metadata } from "next";
import { getCatalog } from "@/lib/puente/catalog";
import { getStories } from "@/lib/puente/content";
import { RadarExplorer, type RadarInitial, type Tab } from "@/components/puente/RadarExplorer";
import { CITIES, type CityKey } from "@/lib/radar/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Radar: startups de Colombia y sus empleos verificados · Puente",
  description: "Un solo mapa con las startups colombianas revisadas a mano, sus empleos verificados (con salario y tipo de contrato) e historias de quienes ya trabajan en ellas.",
  alternates: { canonical: "/mapa" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Puente Radar: the public map, with jobs, first-job filters and stories built in. */
export default async function MapaPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [{ startups, jobs }, stories] = await Promise.all([getCatalog("public"), getStories()]);
  const tab = one(sp.tab);
  const city = one(sp.ciudad);
  const initial: RadarInitial = {
    tab: tab === "empleos" || tab === "historias" ? (tab as Tab) : undefined,
    primer: one(sp.primer) === "1",
    city: city && city in CITIES ? (city as CityKey) : undefined,
    startup: one(sp.startup),
    job: one(sp.empleo),
  };
  return <RadarExplorer startups={startups} jobs={jobs} stories={stories} initial={initial} />;
}
