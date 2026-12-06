import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStartup } from "@/lib/puente/catalog";
import { StartupProfile } from "@/components/puente/StartupProfile";
import { ProfileStories } from "@/components/puente/Stories";
import { getAmbassadorCount, getQuestions, getStories } from "@/lib/puente/content";
import { ProfileCommunity } from "@/components/puente/Community";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getStartup((await params).id, "public");
  if (!found) return { title: "Startup no disponible · Puente" };
  const { startup: s, jobs } = found;
  const title = `${s.title}: empleos y datos verificados`;
  const description = `${s.about} ${jobs.length === 1 ? "1 empleo verificado" : `${jobs.length} empleos verificados`} por Puente.`.trim();
  return {
    title: `${title} · Puente`,
    description,
    alternates: { canonical: `/startups/${s.id}` },
    openGraph: { title, description, type: "website", locale: "es_CO", url: `/startups/${s.id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function StartupPage({ params }: Props) {
  const found = await getStartup((await params).id, "public");
  if (!found) notFound();
  const id = found.startup.id;
  const [stories, ambassadors, questions] = await Promise.all([getStories(id), getAmbassadorCount(id), getQuestions(id)]);
  return (
    <StartupProfile s={found.startup} jobs={found.jobs}>
      <ProfileStories stories={stories} />
      <ProfileCommunity startupId={id} startupTitle={found.startup.title} ambassadors={ambassadors} questions={questions} />
    </StartupProfile>
  );
}
