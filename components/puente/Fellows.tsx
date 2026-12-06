"use client";

import { useState } from "react";
import { useTx } from "./bits";
import { PuenteForm } from "./PuenteForm";

export function FellowsForms() {
  const { tx } = useTx();
  const [tab, setTab] = useState<"fellow" | "startup">("fellow");
  const tabs = [
    ["fellow", tx("Quiero aplicar como fellow", "I want to apply as a fellow")],
    ["startup", tx("Soy startup y quiero participar", "I'm a startup and want to take part")],
  ] as const;

  return (
    <section aria-labelledby="fellows-forms-h" className="rounded-2xl border border-line bg-paper p-4 sm:p-6">
      <h2 id="fellows-forms-h" className="sr-only">
        {tx("Formularios", "Forms")}
      </h2>
      <div role="tablist" aria-label={tx("Elige un formulario", "Choose a form")} className="mb-5 flex flex-col gap-2 sm:flex-row">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            id={`tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`panel-${k}`}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-full border px-4 py-2.5 text-sm font-semibold ${tab === k ? "border-verde bg-verde text-on-verde" : "border-line text-ink hover:border-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="panel-fellow" aria-labelledby="tab-fellow" hidden={tab !== "fellow"}>
        <PuenteForm
          kind="fellow"
          fields={[
            { name: "name", required: true, label: { es: "Nombre completo", en: "Full name" } },
            { name: "email", type: "email", required: true, label: { es: "Correo", en: "Email" } },
            { name: "phone", type: "tel", label: { es: "WhatsApp", en: "WhatsApp" }, placeholder: "+57 300 000 0000" },
            { name: "city", required: true, label: { es: "Ciudad", en: "City" } },
            {
              name: "education",
              type: "select",
              required: true,
              label: { es: "Nivel de estudios", en: "Education" },
              options: [
                { value: "bachillerato", label: tx("Bachillerato", "High school") },
                { value: "tecnico", label: tx("Técnico / tecnólogo (SENA)", "Technical degree (SENA)") },
                { value: "profesional", label: tx("Profesional", "University degree") },
                { value: "en_curso", label: tx("Estudiando", "Currently studying") },
              ],
            },
            { name: "current_work", label: { es: "¿En qué trabajas hoy?", en: "What do you do today?" }, placeholder: tx("Ej. asesor en un call center", "e.g. call centre agent") },
            {
              name: "interest",
              type: "select",
              required: true,
              label: { es: "Área que te interesa", en: "Area you're interested in" },
              options: [
                { value: "atencion_cliente", label: tx("Atención al cliente", "Customer service") },
                { value: "ventas", label: tx("Ventas", "Sales") },
                { value: "operaciones", label: tx("Operaciones y logística", "Operations and logistics") },
                { value: "finanzas", label: tx("Finanzas y administración", "Finance and admin") },
                { value: "marketing", label: tx("Marketing", "Marketing") },
                { value: "tecnologia", label: tx("Tecnología", "Technology") },
                { value: "no_se", label: tx("Todavía no sé", "Not sure yet") },
              ],
            },
            { name: "why", type: "textarea", required: true, label: { es: "¿Por qué quieres trabajar en una startup?", en: "Why do you want to work at a startup?" }, hint: { es: "Unas líneas bastan. No necesitamos hoja de vida.", en: "A few lines is enough. We don't need a CV." } },
          ]}
          purpose={{ es: "Acepto que Puente use estos datos solo para el Piloto Fellows 2027 y para contactarme sobre él.", en: "I agree that Puente may use this data only for the 2027 Fellows Pilot and to contact me about it." }}
          submit={{ es: "Enviar mi aplicación", en: "Send my application" }}
          success={{ es: "Gracias. Te escribiremos cuando abramos el piloto con los detalles y los siguientes pasos.", en: "Thanks. We'll write to you when the pilot opens, with the details and next steps." }}
        />
      </div>

      <div role="tabpanel" id="panel-startup" aria-labelledby="tab-startup" hidden={tab !== "startup"}>
        <PuenteForm
          kind="fellow-startup"
          fields={[
            { name: "company", required: true, label: { es: "Startup", en: "Startup" } },
            { name: "name", required: true, label: { es: "Tu nombre", en: "Your name" } },
            { name: "role", required: true, label: { es: "Tu cargo", en: "Your role" } },
            { name: "email", type: "email", required: true, label: { es: "Correo de trabajo", en: "Work email" } },
            { name: "phone", type: "tel", label: { es: "WhatsApp", en: "WhatsApp" } },
            { name: "city", required: true, label: { es: "Ciudad", en: "City" } },
            { name: "roles_needed", type: "textarea", required: true, label: { es: "¿Qué roles podrías abrir para fellows?", en: "Which roles could you open for fellows?" }, placeholder: tx("Ej. 2 agentes de soporte, 1 analista de operaciones", "e.g. 2 support agents, 1 operations analyst") },
            { name: "notes", type: "textarea", label: { es: "Algo más que debamos saber", en: "Anything else we should know" } },
          ]}
          purpose={{ es: "Acepto que Puente use estos datos solo para el Piloto Fellows 2027 y para contactarme sobre él.", en: "I agree that Puente may use this data only for the 2027 Fellows Pilot and to contact me about it." }}
          submit={{ es: "Quiero participar", en: "I want to take part" }}
          success={{ es: "Gracias. Te contactaremos para contarte cómo funcionará el piloto.", en: "Thanks. We'll get in touch to explain how the pilot will work." }}
        />
      </div>
    </section>
  );
}
