import type { Metadata } from "next";
import { OfferComparator, StartupExplainer } from "@/components/puente/StartupVsCorporate";
import { PageIntro } from "@/components/puente/PageIntro";

export const metadata: Metadata = {
  title: "¿Startup o empresa tradicional? Guía honesta y comparador de ofertas · Puente",
  description: "Qué es una startup, qué significan seed y Serie A, estabilidad, prestaciones y opciones de acciones. Compara dos ofertas de trabajo en pesos.",
  alternates: { canonical: "/startup-o-corporativo" },
};

export default function StartupOCorporativoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Guía", en: "Guide" }}
        title={{ es: "¿Startup o empresa tradicional?", en: "Startup or traditional company?" }}
        lead={{
          es: "Lo que conviene saber antes de aceptar una oferta, explicado sin rodeos. Al final puedes comparar dos ofertas en pesos.",
          en: "What's worth knowing before you accept an offer, explained plainly. At the end you can compare two offers in pesos.",
        }}
      />
      <StartupExplainer />
      <div id="comparador" className="mt-8 scroll-mt-24">
        <OfferComparator />
      </div>
    </div>
  );
}
