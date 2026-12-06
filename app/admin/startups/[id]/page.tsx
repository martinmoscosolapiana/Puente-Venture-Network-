import Link from "next/link";
import { notFound } from "next/navigation";
import { getStartup } from "@/lib/puente/catalog";
import { FUNDING_STAGES, LABELS } from "@/lib/puente/model";
import { SEED } from "@/lib/puente/seed";
import { CITIES, SECTORS } from "@/lib/radar/data";
import { saveStartup } from "../../actions";
import { Area, Field, Pill, Saved, Select, btn } from "../../ui";

export default async function EditStartup({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const found = await getStartup(id, "internal");
  if (!found) notFound();
  const { startup: s, jobs } = found;
  const today = new Date().toISOString().slice(0, 10);
  const seedNote = SEED[s.id]?.notes;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/startups" className="text-sm text-muted hover:text-ink">
          ← Startups
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{s.title}</h1>
        <p className="text-sm text-muted">
          {s.domain} · {jobs.length} empleos · {s.verified_by_puente_date ? <Pill tone="ok">Verificada {s.verified_by_puente_date}</Pill> : <Pill tone="warn">Sin verificar: no aparece en el sitio público</Pill>}
        </p>
      </div>
      <Saved show={saved === "1"} />
      {seedNote && <p className="rounded-lg border border-line bg-paper p-3 text-xs text-muted">Notas de la investigación: {seedNote}</p>}
      {s.sources.length > 0 && (
        <p className="text-xs text-muted">
          Fuentes:{" "}
          {s.sources.slice(0, 6).map((u) => (
            <a key={u} href={u} target="_blank" rel="noreferrer" className="mr-2 underline">
              {new URL(u).hostname}
            </a>
          ))}
        </p>
      )}

      <form action={saveStartup} className="space-y-6">
        <input type="hidden" name="id" value={s.id} />

        <fieldset className="grid gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Perfil</legend>
          <Field label="Nombre" name="title" value={s.title} />
          <Field label="Dominio" name="domain" value={s.domain} />
          <Select label="Sector" name="sector" value={s.sector} options={SECTORS.map((x) => ({ value: x, label: x }))} empty={null} />
          <Select label="Ciudad" name="city" value={s.city} options={Object.entries(CITIES).map(([k, c]) => ({ value: k, label: c.name }))} empty={null} />
          <Field label="Página de empleos" name="careersUrl" value={s.careersUrl} type="url" />
          <Field label="Año de fundación" name="founded_year" value={s.founded_year} type="number" />
          <div className="sm:col-span-2">
            <Area label="Qué hace" name="about" value={s.about} rows={2} />
          </div>
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Señales de confianza (solo datos con fuente)</legend>
          <Select label="Etapa de financiación" name="funding_stage" value={s.funding_stage} options={FUNDING_STAGES.map((x) => ({ value: x, label: LABELS.stage[x].es }))} />
          <Field label="Última ronda (USD)" name="last_round_amount_usd" value={s.last_round_amount_usd} type="number" hint="Ej. 50000000. Vacío si no es público." />
          <Field label="Fecha última ronda" name="last_round_date" value={s.last_round_date} placeholder="AAAA-MM o AAAA-MM-DD" />
          <Field label="Tamaño del equipo" name="team_size_range" value={s.team_size_range} placeholder="ej. 51-200" />
          <Field label="Inversionistas (separados por coma)" name="investors" value={s.investors.join(", ")} />
          <Field label="Aceleradoras (separadas por coma)" name="accelerators" value={s.accelerators.join(", ")} />
          <Area label="Nota de estado (ej. despidos, adquisición)" name="status_note" value={s.status_note} rows={2} />
          <Field label="Fecha de la nota" name="status_note_date" value={s.status_note_date} type="date" />
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-verde/40 bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Verificación</legend>
          <Field label="Verificado por Puente (fecha)" name="verified_by_puente_date" value={s.verified_by_puente_date} type="date" hint={`Pon la fecha de hoy (${today}) después de revisarla a mano. Vacía = oculta del sitio público.`} />
        </fieldset>

        <button className={btn}>Guardar</button>
      </form>

      <section className="rounded-xl border border-line bg-paper p-4">
        <h2 className="font-semibold text-ink">Empleos</h2>
        <ul className="mt-2 divide-y divide-line text-sm">
          {jobs.map((j) => (
            <li key={j.id} className="flex items-center justify-between gap-2 py-2">
              <Link href={`/admin/jobs/${encodeURIComponent(j.id)}`} className="text-ink hover:underline">
                {j.title}
              </Link>
              {j.verified_at ? <Pill tone="ok">{j.verified_at}</Pill> : <Pill tone="warn">Sin verificar</Pill>}
            </li>
          ))}
          {jobs.length === 0 && <li className="py-2 text-muted">Sin empleos sincronizados.</li>}
        </ul>
      </section>
    </div>
  );
}
