import Link from "next/link";
import { sqlSafe } from "@/lib/db";
import { getCatalog } from "@/lib/puente/catalog";

export default async function AdminHome() {
  const [internal, pub, counts] = await Promise.all([
    getCatalog("internal"),
    getCatalog("public"),
    sqlSafe<{ k: string; n: number }>(
      `select 'amb' k, count(*)::int n from ambassadors where status='pending'
       union all select 'q', count(*)::int from questions where status='pending'
       union all select 'fel', count(*)::int from fellows_applications where status='new'
       union all select 'ev', count(*)::int from events where created_at > now() - interval '7 days'`,
    ),
  ]);
  const c = Object.fromEntries(counts.map((r) => [r.k, r.n]));
  const db = process.env.DATABASE_URL ? "Neon (DATABASE_URL)" : "Local (PGlite en .data/)";

  const cards = [
    { href: "/admin/startups", n: `${pub.startups.length} / ${internal.startups.length}`, label: "Startups verificadas / total" },
    { href: "/admin/jobs?f=pending", n: `${pub.jobs.length} / ${internal.jobs.length}`, label: "Empleos públicos / total" },
    { href: "/admin/embajadores", n: c.amb ?? 0, label: "Embajadores por revisar" },
    { href: "/admin/preguntas", n: c.q ?? 0, label: "Preguntas por moderar" },
    { href: "/admin/fellows", n: c.fel ?? 0, label: "Solicitudes Fellows nuevas" },
    { href: "/admin/eventos", n: c.ev ?? 0, label: "Eventos (7 días)" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Resumen</h1>
        <p className="mt-1 text-sm text-muted">Base de datos: {db}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((k) => (
          <Link key={k.href} href={k.href} className="rounded-xl border border-line bg-paper p-4 hover:border-verde">
            <div className="text-2xl font-semibold text-ink">{k.n}</div>
            <div className="text-sm text-muted">{k.label}</div>
          </Link>
        ))}
      </div>
      <div className="rounded-xl border border-line bg-paper p-4 text-sm text-muted">
        <p className="font-medium text-ink">Cómo se publica algo</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Revisa la startup a mano y pon la fecha en “Verificado por Puente”. Sin esa fecha no aparece en el sitio público.</li>
          <li>Revisa cada empleo (salario, contrato, seguridad social) y marca “Verificar hoy”. Solo los empleos con fecha de verificación se publican.</li>
          <li>Deja vacío lo que no sepas: el sitio muestra “Sin dato” o “Salario no publicado”, nunca un valor inventado.</li>
        </ol>
      </div>
    </div>
  );
}
