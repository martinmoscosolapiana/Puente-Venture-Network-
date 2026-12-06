import type { Metadata } from "next";
import { getCatalog } from "@/lib/puente/catalog";
import { EcosystemMap, type JobFlags } from "@/components/puente/EcosystemMap";
import { PageIntro } from "@/components/puente/PageIntro";
import { MapNotes } from "@/components/puente/MapNotes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mapa de startups de Colombia que están contratando · Puente",
  description: "Startups colombianas revisadas a mano en Bogotá, Medellín, Cali y Barranquilla: etapa, inversionistas y empleos verificados.",
  alternates: { canonical: "/mapa" },
};

export default async function MapaPage() {
  const { startups, jobs } = await getCatalog("public");
  const flags: JobFlags = {};
  for (const j of jobs) {
    const f = (flags[j.startupId] ??= { noExperience: false, noEnglish: false });
    if (j.no_experience) f.noExperience = true;
    if (j.english_required === "none") f.noEnglish = true;
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Mapa del ecosistema", en: "Ecosystem map" }}
        title={{ es: "Startups de Colombia que puedes conocer y a las que puedes aplicar", en: "Colombian startups you can get to know and apply to" }}
        lead={{
          es: "Filtra por ciudad, sector, etapa o inversionista, o busca las que contratan sin experiencia o sin inglés.",
          en: "Filter by city, sector, stage or investor, or find the ones hiring without experience or English.",
        }}
      />
      <EcosystemMap startups={startups} flags={flags} />
      <MapNotes />
    </div>
  );
}
