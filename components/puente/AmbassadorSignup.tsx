"use client";

import { useTx } from "./bits";
import { PuenteForm } from "./PuenteForm";

export function AmbassadorSignup({ startups }: { startups: { value: string; label: string }[] }) {
  const { tx } = useTx();
  const steps = [
    [tx("Te inscribes", "You sign up"), tx("Con tu nombre, tu startup, tu rol y tu LinkedIn.", "With your name, startup, role and LinkedIn.")],
    [tx("Lo revisamos", "We check it"), tx("Confirmamos que trabajas ahí antes de mostrarte en el perfil.", "We confirm you work there before listing you on the profile.")],
    [tx("Recibes tu enlace", "You get your link"), tx("Un enlace con tu código (?ref=…) para compartir empleos. Vemos cuántas personas llegan por ti.", "A link with your code (?ref=…) to share jobs. We see how many people come through you.")],
  ];
  return (
    <div className="space-y-8">
      <ol className="grid gap-3 sm:grid-cols-3">
        {steps.map(([t, d], i) => (
          <li key={t} className="rounded-2xl border border-line bg-paper p-4">
            <span className="text-sm font-semibold text-verde">{i + 1}</span>
            <p className="mt-1 font-semibold">{t}</p>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </li>
        ))}
      </ol>
      <section aria-labelledby="amb-form-h" className="rounded-2xl border border-line bg-paper p-4 sm:p-6">
        <h2 id="amb-form-h" className="mb-4 font-display text-xl font-semibold">{tx("Inscríbete como embajador", "Sign up as an ambassador")}</h2>
        <PuenteForm
          kind="embajador"
          fields={[
            { name: "name", required: true, label: { es: "Nombre completo", en: "Full name" } },
            { name: "startup_id", type: "select", required: true, options: startups, label: { es: "Startup donde trabajas", en: "Startup you work at" } },
            { name: "role", required: true, label: { es: "Tu rol", en: "Your role" }, placeholder: "Agente de soporte" },
            { name: "linkedin", type: "url", label: { es: "Perfil de LinkedIn", en: "LinkedIn profile" }, placeholder: "https://www.linkedin.com/in/…", hint: { es: "Nos ayuda a confirmar que trabajas ahí.", en: "Helps us confirm you work there." } },
            { name: "email", type: "email", required: true, label: { es: "Correo", en: "Email" } },
          ]}
          purpose={{
            es: "Acepto que Puente use estos datos para verificar que trabajo en la startup, contarme entre los embajadores de su perfil si me aprueban, y contactarme.",
            en: "I agree that Puente may use this data to verify that I work at the startup, count me among the ambassadors on its profile if approved, and contact me.",
          }}
          submit={{ es: "Enviar inscripción", en: "Send sign-up" }}
          success={{ es: "Gracias. Revisamos cada inscripción a mano y te escribimos con tu enlace cuando quede aprobada.", en: "Thanks. We review every sign-up by hand and will email you your link once approved." }}
        />
      </section>
    </div>
  );
}
