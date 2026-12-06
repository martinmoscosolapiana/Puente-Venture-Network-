import Link from "next/link";
import { getCatalog } from "@/lib/puente/catalog";
import { CITIES, SECTORS } from "@/lib/radar/data";
import { createStartup } from "../actions";
import { Field, Pill, Select, btn, inputCls } from "../ui";

export default async function AdminStartups({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; error?: string }> }) {
  const { q = "", f = "all", error } = await searchParams;
  const { startups } = await getCatalog("internal");
  const query = q.toLowerCase();
  const list = startups
    .filter((s) => (f === "verified" ? s.verified_by_puente_date : f === "pending" ? !s.verified_by_puente_date : true))
    .filter((s) => !query || s.title.toLowerCase().includes(query) || (s.domain ?? "").includes(query))
    .sort((a, b) => Number(!!b.verified_by_puente_date) - Number(!!a.verified_by_puente_date) || b.open_jobs - a.open_jobs || a.title.localeCompare(b.title));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Startups</h1>

      <form className="flex flex-wrap gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre o dominio" className={`${inputCls} max-w-xs`} aria-label="Buscar" />
        <select name="f" defaultValue={f} className={`${inputCls} max-w-[12rem]`} aria-label="Filtro">
          <option value="all">Todas</option>
          <option value="verified">Verificadas</option>
          <option value="pending">Sin verificar</option>
        </select>
        <button className={btn}>Filtrar</button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-muted">
            <tr>
              <th className="px-3 py-2">Startup</th>
              <th className="px-3 py-2">Ciudad</th>
              <th className="px-3 py-2">Etapa</th>
              <th className="px-3 py-2">Empleos</th>
              <th className="px-3 py-2">Verificada</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} className="border-b border-line last:border-0">
                <td className="px-3 py-2">
                  <Link href={`/admin/startups/${s.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                    {s.title}
                  </Link>
                  {s.manual && <span className="ml-2"><Pill>manual</Pill></span>}
                  <div className="text-xs text-muted">{s.domain}</div>
                </td>
                <td className="px-3 py-2 text-muted">{CITIES[s.city]?.name ?? s.city}</td>
                <td className="px-3 py-2 text-muted">{s.funding_stage ?? "—"}</td>
                <td className="px-3 py-2 text-muted">{s.open_jobs}</td>
                <td className="px-3 py-2">{s.verified_by_puente_date ? <Pill tone="ok">{s.verified_by_puente_date}</Pill> : <Pill tone="warn">No</Pill>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-line bg-paper p-4">
        <h2 className="font-semibold text-ink">Agregar startup a mano</h2>
        {error === "name" && <p className="mt-2 text-sm text-clay">Falta el nombre.</p>}
        <form action={createStartup} className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="Nombre" name="title" />
          <Field label="Dominio" name="domain" placeholder="ejemplo.co" />
          <Select label="Sector" name="sector" options={SECTORS.map((s) => ({ value: s, label: s }))} />
          <Select label="Ciudad" name="city" options={Object.entries(CITIES).map(([k, c]) => ({ value: k, label: c.name }))} />
          <Field label="Página de empleos" name="careersUrl" type="url" />
          <Field label="Año de fundación" name="founded_year" type="number" />
          <div className="sm:col-span-2">
            <Field label="Qué hace (una línea)" name="about" />
          </div>
          <div className="sm:col-span-2">
            <button className={btn}>Crear y editar</button>
          </div>
        </form>
      </section>
    </div>
  );
}
