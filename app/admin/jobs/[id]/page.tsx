import Link from "next/link";
import { notFound } from "next/navigation";
import { getJob } from "@/lib/puente/catalog";
import { CATEGORIES, CONTRACT_TYPES, EDUCATION_LEVELS, ENGLISH_LEVELS, LABELS, WORK_MODES } from "@/lib/puente/model";
import { saveJob } from "../../actions";
import { Check, Field, Pill, Saved, Select, TriState, btn } from "../../ui";

export default async function EditJob({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id: raw } = await params;
  const { saved } = await searchParams;
  const id = decodeURIComponent(raw);
  const found = await getJob(id, "internal");
  if (!found) notFound();
  const { job: j, startup: s } = found;
  const opts = <T extends string>(keys: readonly T[], labels: Record<T, { es: string }>) => keys.map((k) => ({ value: k, label: labels[k].es }));

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/admin/jobs?s=${s.id}`} className="text-sm text-muted hover:text-ink">
          ← Empleos de {s.title}
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{j.title}</h1>
        <p className="text-sm text-muted">
          <Link href={`/admin/startups/${s.id}`} className="underline">
            {s.title}
          </Link>{" "}
          · {j.location || "Sin ubicación"} ·{" "}
          {j.url && (
            <a href={j.url} target="_blank" rel="noreferrer" className="underline">
              Ver oferta original ↗
            </a>
          )}
        </p>
        {!s.verified_by_puente_date && <p className="mt-2"><Pill tone="warn">La startup no está verificada: este empleo no se publica aunque lo verifiques.</Pill></p>}
      </div>
      <Saved show={saved === "1"} />

      <form action={saveJob} className="space-y-6">
        <input type="hidden" name="id" value={j.id} />
        <fieldset className="grid gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Oferta</legend>
          <Field label="Cargo" name="title" value={j.title} />
          <Field label="Ubicación" name="location" value={j.location} />
          <div className="sm:col-span-2">
            <Field label="Enlace de la oferta" name="url" value={j.url} type="url" hint="Siempre la web o el portal oficial de la startup." />
          </div>
          <Select label="Categoría" name="category" value={j.category} options={opts(CATEGORIES, LABELS.category)} empty={null} />
          <Select label="Modalidad" name="work_mode" value={j.work_mode} options={opts(WORK_MODES, LABELS.mode)} empty={null} />
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Salario y contrato (deja vacío si no está publicado)</legend>
          <Field label="Salario mínimo (COP/mes)" name="salary_min_cop" value={j.salary_min_cop} type="number" />
          <Field label="Salario máximo (COP/mes)" name="salary_max_cop" value={j.salary_max_cop} type="number" />
          <Select label="Tipo de contrato" name="contract_type" value={j.contract_type} options={opts(CONTRACT_TYPES, LABELS.contract)} />
          <TriState label="Paga salud, pensión y prestaciones" name="social_security_paid" value={j.social_security_paid} />
          <p className="text-xs text-muted sm:col-span-2">“Empleo formal” aparece solo con contrato indefinido o fijo y seguridad social = Sí.</p>
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-line bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Requisitos</legend>
          <Select label="Inglés" name="english_required" value={j.english_required} options={opts(ENGLISH_LEVELS, LABELS.english)} />
          <Select label="Educación mínima" name="education_level" value={j.education_level} options={opts(EDUCATION_LEVELS, LABELS.education)} />
          <Check label="No requiere experiencia" name="no_experience" checked={j.no_experience} />
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-verde/40 bg-paper p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold text-ink">Verificación</legend>
          <Field label="Verificado por Puente (fecha)" name="verified_at" value={j.verified_at} type="date" />
          <div className="space-y-2 pt-6">
            <Check label="Verificar hoy (pone la fecha de hoy)" name="verify_now" />
            <Check label="Ocultar este empleo del sitio público" name="hidden" checked={!!j.hidden} />
          </div>
        </fieldset>

        <button className={btn}>Guardar</button>
      </form>
    </div>
  );
}
