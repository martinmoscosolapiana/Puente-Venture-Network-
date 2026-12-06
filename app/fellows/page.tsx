import type { Metadata } from "next";
import { PageIntro } from "@/components/puente/PageIntro";
import { FellowsForms } from "@/components/puente/Fellows";
import { FellowsAbout } from "@/components/puente/FellowsAbout";

export const metadata: Metadata = {
  title: "Puente Fellows · Piloto 2027 · Puente",
  description: "Un piloto para que personas sin experiencia en startups entren a una startup colombiana verificada. Inscríbete como fellow o como startup.",
  alternates: { canonical: "/fellows" },
};

export default function FellowsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <PageIntro
        eyebrow={{ es: "Puente Fellows · Piloto 2027", en: "Puente Fellows · 2027 Pilot" }}
        title={{ es: "Tu primera puerta a una startup, con acompañamiento", en: "Your first door into a startup, with support" }}
        lead={{
          es: "Estamos preparando un piloto en 2027 para que personas que nunca han trabajado en una startup entren a una, verificada por Puente, con acompañamiento durante los primeros meses.",
          en: "We're preparing a 2027 pilot so people who have never worked at a startup can join one, verified by Puente, with support during the first months.",
        }}
      />
      <FellowsAbout />
      <FellowsForms />
    </div>
  );
}
