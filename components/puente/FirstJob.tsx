"use client";

import { useMemo, useState } from "react";
import { EDUCATION_LEVELS, LABELS, NON_TECH, type Category, type EducationLevel, type PJob, type PStartup } from "@/lib/puente/model";
import { inputCls, useTx } from "./bits";
import { EmptyJobs, PublicJobCard } from "./JobsBoard";

const ORDER: Record<EducationLevel, number> = { bachillerato: 0, tecnico: 1, profesional: 2 };

/** Non-tech startup jobs, filtered by what the person already has (education, experience). */
export function FirstJob({ jobs, startups }: { jobs: PJob[]; startups: PStartup[] }) {
  const { tx, locale } = useTx();
  const byId = useMemo(() => new Map(startups.map((s) => [s.id, s])), [startups]);
  const [cat, setCat] = useState<Category | "">("");
  const [edu, setEdu] = useState<EducationLevel | "">("");
  const [noExp, setNoExp] = useState(false);

  const pool = useMemo(() => jobs.filter((j) => NON_TECH.includes(j.category)), [jobs]);
  const count = (c: Category) => pool.filter((j) => j.category === c).length;
  const list = pool.filter((j) => {
    if (cat && j.category !== cat) return false;
    // "I have bachillerato" shows jobs asking for bachillerato; unknown requirements are kept (check the posting).
    if (edu && j.education_level && ORDER[j.education_level] > ORDER[edu]) return false;
    if (noExp && !j.no_experience) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Tipo de trabajo", "Type of work")}>
        <Chip on={cat === ""} onClick={() => setCat("")}>
          {tx("Todos", "All")} ({pool.length})
        </Chip>
        {NON_TECH.map((c) => (
          <Chip key={c} on={cat === c} onClick={() => setCat(c)}>
            {LABELS.category[c][locale]} ({count(c)})
          </Chip>
        ))}
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-end">
        <label className="text-sm sm:w-72">
          <span className="mb-1 block font-medium">{tx("Tu nivel de estudios", "Your education")}</span>
          <select value={edu} onChange={(e) => setEdu(e.target.value as EducationLevel | "")} className={inputCls}>
            <option value="">{tx("Cualquiera", "Any")}</option>
            {EDUCATION_LEVELS.map((x) => (
              <option key={x} value={x}>
                {LABELS.education[x][locale]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={noExp} onChange={(e) => setNoExp(e.target.checked)} className="h-5 w-5 accent-[var(--verde)]" />
          {tx("Sin experiencia", "No experience")}
        </label>
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {list.length === 1 ? tx("1 empleo", "1 job") : tx(`${list.length} empleos`, `${list.length} jobs`)}
      </p>
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((j) => (
            <PublicJobCard key={j.id} job={j} startup={byId.get(j.startupId)!} />
          ))}
        </div>
      ) : (
        <EmptyJobs filtered={pool.length > 0} />
      )}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`rounded-full border px-4 py-2 text-sm font-medium ${on ? "border-verde bg-verde text-on-verde" : "border-line bg-paper text-ink hover:border-ink"}`}>
      {children}
    </button>
  );
}

/** What each kind of non-tech startup job is, in plain words. */
export function FirstJobGuide() {
  const { tx } = useTx();
  const items = [
    [tx("Atención al cliente", "Customer service"), tx("Resuelves dudas de usuarios por chat, teléfono o WhatsApp. Suele pedir buena escritura y paciencia, no un título.", "You answer users' questions by chat, phone or WhatsApp. It usually asks for good writing and patience, not a degree.")],
    [tx("Ventas", "Sales"), tx("Contactas negocios o personas y les explicas el producto. Muchas startups pagan salario base más comisión.", "You reach out to businesses or people and explain the product. Many startups pay a base salary plus commission.")],
    [tx("Operaciones y logística", "Operations and logistics"), tx("Haces que las cosas pasen: pedidos, entregas, inventario, proveedores. Ideal si eres organizado.", "You make things happen: orders, deliveries, stock, suppliers. A good fit if you're organised.")],
    [tx("Finanzas y administración", "Finance and admin"), tx("Facturas, pagos, conciliaciones y apoyo al equipo. Un técnico o tecnólogo del SENA suele ser suficiente para empezar.", "Invoices, payments, reconciliations and team support. A SENA technical degree is often enough to start.")],
  ];
  return (
    <section aria-labelledby="guide-h" className="mt-12">
      <h2 id="guide-h" className="font-display text-xl font-semibold">{tx("¿Qué hace cada trabajo?", "What does each job involve?")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line bg-paper p-4">
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
