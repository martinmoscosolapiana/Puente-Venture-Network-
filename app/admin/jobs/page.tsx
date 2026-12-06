import Link from "next/link";
import { getCatalog } from "@/lib/puente/catalog";
import { CATEGORIES, LABELS, formatSalary, isFormal } from "@/lib/puente/model";
import { createJob } from "../actions";
import { Field, Pill, Select, btn, inputCls } from "../ui";

export default async function AdminJobs({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; s?: string; error?: string }> }) {
  const { q = "", f = "all", s = "", error } = await searchParams;
  const { jobs, startups } = await getCatalog("internal");
  const byId = new Map(startups.map((x) => [x.id, x]));
  const query = q.toLowerCase();
  const list = jobs
    .filter((j) => (f === "pending" ? !j.verified_at : f === "verified" ? j.verified_at : true))
    .filter((j) => !s || j.startupId === s)
    .filter((j) => !query || j.title.toLowerCase().includes(query) || (byId.get(j.startupId)?.title ?? "").toLowerCase().includes(query));
  const withJobs = startups.filter((x) => x.open_jobs > 0).sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Empleos</h1>
      <p className="text-sm text-muted">Un empleo solo se publica si tiene fecha de verificación y su startup está verificada.</p>

      <form className="flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Buscar cargo o startup" className={`${inputCls} max-w-xs`} aria-label="Buscar" />
        <select name="s" defaultValue={s} className={`${inputCls} max-w-[14rem]`} aria-label="Startup">
          <option value="">Todas las startups</option>
          {withJobs.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title} ({x.open_jobs})
            </option>
          ))}
        </select>
        <select name="f" defaultValue={f} className={`${inputCls} max-w-[12rem]`} aria-label="Filtro">
          <option value="all">Todos</option>
          <option value="pending">Sin verificar</option>
          <option value="verified">Verificados</option>
        </select>
        <button className={btn}>Filtrar</button>
      </form>

      <p className="text-sm text-muted">{list.length} empleos</p>
      <div className="overflow-x-auto rounded-xl border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-muted">
            <tr>
              <th className="px-3 py-2">Cargo</th>
              <th className="px-3 py-2">Startup</th>
              <th className="px-3 py-2">Salario</th>
              <th className="px-3 py-2">Formal</th>
              <th className="px-3 py-2">Verificado</th>
            </tr>
          </thead>
          <tbody>
            {list.slice(0, 300).map((j) => (
              <tr key={j.id} className="border-b border-line last:border-0">
                <td className="px-3 py-2">
                  <Link href={`/admin/jobs/${encodeURIComponent(j.id)}`} className="font-medium text-ink hover:underline">
                    {j.title}
                  </Link>
                  <div className="text-xs text-muted">{LABELS.category[j.category].es}</div>
                </td>
                <td className="px-3 py-2 text-muted">{byId.get(j.startupId)?.title ?? j.startupId}</td>
                <td className="px-3 py-2 text-muted">{formatSalary(j) ?? "—"}</td>
                <td className="px-3 py-2">{isFormal(j) ? <Pill tone="ok">Sí</Pill> : <Pill>—</Pill>}</td>
                <td className="px-3 py-2">{j.verified_at ? <Pill tone="ok">{j.verified_at}</Pill> : <Pill tone="warn">No</Pill>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-line bg-paper p-4">
        <h2 className="font-semibold text-ink">Agregar empleo a mano</h2>
        {error === "missing" && <p className="mt-2 text-sm text-clay">Faltan el cargo o la startup.</p>}
        <form action={createJob} className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Cargo" name="title" />
          <Select label="Startup" name="startupId" options={startups.slice().sort((a, b) => a.title.localeCompare(b.title)).map((x) => ({ value: x.id, label: x.title }))} empty="— Elige —" />
          <Field label="Enlace de la oferta (en la web de la startup)" name="url" type="url" />
          <Field label="Ubicación" name="location" placeholder="Bogotá" />
          <Select label="Categoría" name="category" options={CATEGORIES.map((c) => ({ value: c, label: LABELS.category[c].es }))} />
          <div className="sm:col-span-2">
            <button className={btn}>Crear y editar</button>
          </div>
        </form>
      </section>
    </div>
  );
}
