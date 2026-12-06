import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin · Puente", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Resumen"],
  ["/admin/startups", "Startups"],
  ["/admin/jobs", "Empleos"],
  ["/admin/historias", "Historias"],
  ["/admin/embajadores", "Embajadores"],
  ["/admin/preguntas", "Preguntas"],
  ["/admin/fellows", "Fellows"],
  ["/admin/eventos", "Eventos"],
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-crema/40">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/admin" className="font-semibold text-ink">
            Puente · Admin
          </Link>
          <nav aria-label="Admin" className="flex flex-wrap gap-1">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className="rounded-md px-2.5 py-1 text-sm text-muted hover:bg-niebla hover:text-ink">
                {label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="ml-auto text-sm text-muted hover:text-ink">
            Ver sitio ↗
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
