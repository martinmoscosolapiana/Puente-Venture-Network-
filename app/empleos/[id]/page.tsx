import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getJob } from "@/lib/puente/catalog";
import { formatSalary } from "@/lib/puente/model";
import { JobDetail } from "@/components/puente/JobDetail";
import { TrackView } from "@/components/puente/TrackView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getJob((await params).id, "public");
  if (!found) return { title: "Empleo no disponible · Puente" };
  const { job, startup } = found;
  const salary = formatSalary(job);
  const title = `${job.title} en ${startup.title}`;
  const description = [salary ?? "Salario no publicado", job.location, "Verificado por Puente"].filter(Boolean).join(" · ");
  return {
    title: `${title} · Puente`,
    description,
    alternates: { canonical: `/empleos/${job.id}` },
    openGraph: { title, description, type: "website", locale: "es_CO", url: `/empleos/${job.id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function JobPage({ params }: Props) {
  const found = await getJob((await params).id, "public");
  if (!found) notFound();
  const { job, startup, catalog } = found;
  const more = catalog.jobs.filter((j) => j.startupId === startup.id && j.id !== job.id).slice(0, 4);
  return (
    <>
      <TrackView name="job_view" props={{ job: job.id, startup: startup.id }} />
      <JobDetail job={job} startup={startup} more={more} />
    </>
  );
}
