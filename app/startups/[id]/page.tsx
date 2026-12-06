import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStartup } from "@/lib/puente/catalog";
import { StartupProfile } from "@/components/puente/StartupProfile";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getStartup((await params).id, "public");
  if (!found) return { title: "Startup no disponible · Puente" };
  const { startup: s, jobs } = found;
  return {
    title: `${s.title}: empleos y datos verificados · Puente`,
    description: `${s.about} ${jobs.length} empleos verificados por Puente.`.trim(),
    alternates: { canonical: `/startups/${s.id}` },
  };
}

export default async function StartupPage({ params }: Props) {
  const found = await getStartup((await params).id, "public");
  if (!found) notFound();
  return <StartupProfile s={found.startup} jobs={found.jobs} />;
}
