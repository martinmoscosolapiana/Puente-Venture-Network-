import type { Metadata } from "next";
import { getCatalog } from "@/lib/puente/catalog";
import { FirstJob, FirstJobGuide } from "@/components/puente/FirstJob";
import { PageIntro } from "@/components/puente/PageIntro";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tu primer empleo en una startup, sin ser programador · Puente",
  description: "Empleos en startups colombianas de atención al cliente, ventas, operaciones, logística, finanzas y más. Filtra por estudios y sin experiencia.",
  alternates: { canonical: "/primer-empleo" },
};

export default async function PrimerEmpleoPage() {
  const { jobs, startups } = await getCatalog("public");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Tu primer empleo startup", en: "Your first startup job" }}
        title={{ es: "No necesitas ser programador para trabajar en una startup", en: "You don't need to code to work at a startup" }}
        lead={{
          es: "El 55% de las startups en Colombia contrata por habilidades, no por la universidad. Aquí están los empleos de atención al cliente, ventas, operaciones y más, con lo que piden de verdad.",
          en: "55% of startups in Colombia hire for skills, not for a university degree. Here are customer service, sales, operations and other jobs, with what they actually ask for.",
        }}
      />
      <FirstJob jobs={jobs} startups={startups} />
      <FirstJobGuide />
    </div>
  );
}
