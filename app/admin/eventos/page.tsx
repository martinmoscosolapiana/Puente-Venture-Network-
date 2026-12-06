import { sqlSafe } from "@/lib/db";

export default async function AdminEvents() {
  const [byName, topJobs, refs] = await Promise.all([
    sqlSafe<{ name: string; d7: number; d30: number; all: number }>(
      `select name,
         count(*) filter (where created_at > now() - interval '7 days')::int d7,
         count(*) filter (where created_at > now() - interval '30 days')::int d30,
         count(*)::int "all"
       from events group by name order by "all" desc`,
    ),
    sqlSafe<{ job: string; views: number; applies: number }>(
      `select props->>'job' job,
         count(*) filter (where name = 'job_view')::int views,
         count(*) filter (where name = 'apply_click')::int applies
       from events where name in ('job_view', 'apply_click') and props ? 'job'
       group by 1 order by applies desc, views desc limit 20`,
    ),
    sqlSafe<{ ref_code: string; visits: number; applies: number }>(
      `select ref_code,
         count(*) filter (where kind = 'visit')::int visits,
         count(*) filter (where kind = 'apply')::int applies
       from referral_clicks group by 1 order by applies desc, visits desc`,
    ),
  ]);

  const Table = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
    <div className="overflow-x-auto rounded-xl border border-line bg-paper">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase text-muted">
          <tr>{head.map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((c, j) => <td key={j} className="px-3 py-2 text-ink">{c}</td>)}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={head.length} className="px-3 py-3 text-muted">Sin datos todavía.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ink">Eventos</h1>
      <p className="text-sm text-muted">Conteos propios, sin cookies de terceros ni datos personales.</p>
      <Table head={["Evento", "7 días", "30 días", "Total"]} rows={byName.map((r) => [r.name, r.d7, r.d30, r.all])} />
      <h2 className="font-semibold text-ink">Empleos con más interés</h2>
      <Table head={["Empleo", "Vistas", "Clics en Aplicar"]} rows={topJobs.map((r) => [r.job, r.views, r.applies])} />
      <h2 className="font-semibold text-ink">Referidos por código</h2>
      <Table head={["Código", "Visitas", "Clics en Aplicar"]} rows={refs.map((r) => [r.ref_code, r.visits, r.applies])} />
    </div>
  );
}
