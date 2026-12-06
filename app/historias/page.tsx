import type { Metadata } from "next";
import { getStories } from "@/lib/puente/content";
import { StoriesBrowser } from "@/components/puente/Stories";
import { PageIntro } from "@/components/puente/PageIntro";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Historias: personas que llegaron a una startup en Colombia · Puente",
  description: "Gente real que pasó de otros trabajos a una startup colombiana: qué hacen hoy y cómo llegaron.",
  alternates: { canonical: "/historias" },
};

export default async function HistoriasPage() {
  const stories = await getStories();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Historias", en: "Stories" }}
        title={{ es: "Personas como tú que ya trabajan en una startup", en: "People like you who already work at a startup" }}
        lead={{
          es: "Antes trabajaban en un call center, en una tienda o en una empresa tradicional. Hoy están en una startup. Así llegaron.",
          en: "They used to work in a call centre, a shop or a traditional company. Today they're at a startup. This is how they got there.",
        }}
      />
      <StoriesBrowser stories={stories} />
    </div>
  );
}
