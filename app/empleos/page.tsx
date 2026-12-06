import type { Metadata } from "next";
import { getCatalog } from "@/lib/puente/catalog";
import { JobsBoard } from "@/components/puente/JobsBoard";
import { PageIntro } from "@/components/puente/PageIntro";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Empleos en startups de Colombia, con salario y verificados · Puente",
  description: "Ofertas de startups colombianas revisadas a mano: salario cuando está publicado, tipo de contrato, empleo formal y fecha de verificación.",
  alternates: { canonical: "/empleos" },
};

export default async function EmpleosPage() {
  const { jobs, startups } = await getCatalog("public");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Empleos en startups", en: "Startup jobs" }}
        title={{ es: "Trabajos en startups de Colombia, con salario y contrato claros", en: "Jobs at Colombian startups, with clear salary and contract" }}
        lead={{
          es: "Cada oferta viene de una startup que revisamos a mano. Te mostramos el salario cuando está publicado, el tipo de contrato y si es empleo formal. Aplicas siempre en la página oficial de la empresa.",
          en: "Every opening comes from a startup we reviewed by hand. We show the salary when it's published, the contract type and whether it's a formal job. You always apply on the company's official page.",
        }}
      />
      <JobsBoard jobs={jobs} startups={startups} />
    </div>
  );
}
