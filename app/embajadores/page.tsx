import type { Metadata } from "next";
import { getCatalog } from "@/lib/puente/catalog";
import { PageIntro } from "@/components/puente/PageIntro";
import { AmbassadorSignup } from "@/components/puente/AmbassadorSignup";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Embajadores: ayuda a otros a llegar a tu startup · Puente",
  description: "Si trabajas en una startup colombiana, responde preguntas de quienes quieren entrar y comparte empleos con tu enlace.",
  alternates: { canonical: "/embajadores" },
};

export default async function EmbajadoresPage() {
  const { startups } = await getCatalog("internal");
  const options = startups.filter((s) => s.status !== "shut down").map((s) => ({ value: s.id, label: s.title })).sort((a, b) => a.label.localeCompare(b.label));
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Embajadores", en: "Ambassadors" }}
        title={{ es: "¿Trabajas en una startup? Ayuda a alguien a llegar", en: "Work at a startup? Help someone get there" }}
        lead={{
          es: "Responde de vez en cuando preguntas de personas que quieren trabajar donde tú trabajas, y comparte los empleos con tu propio enlace.",
          en: "Now and then, answer questions from people who want to work where you work, and share jobs with your own link.",
        }}
      />
      <AmbassadorSignup startups={options} />
    </div>
  );
}
