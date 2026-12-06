import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, JobCard, SaveButton, SampleNote, StartupTags, Tile } from "@/components/radar/ui";
import { CITIES, STARTUPS, jobsFor, startupById } from "@/lib/radar/data";

export function generateStaticParams() {
  return STARTUPS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const s = startupById((await params).id);
  return { title: s ? s.title : "Startup" };
}

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

export default async function StartupPage({ params }: { params: Promise<{ id: string }> }) {
  const s = startupById((await params).id);
  if (!s) notFound();
  const jobs = jobsFor(s.id);
  const similar = STARTUPS.filter((x) => x.id !== s.id && x.sector === s.sector).slice(0, 4);
  const facts: [string, string][] = [
    ["Sector", s.sector],
    ["City", `${CITIES[s.city].name}, ${CITIES[s.city].region}`],
    ["Stage", s.stage],
    ...(s.raised ? ([["Raised", s.raised]] as [string, string][]) : []),
    ...(s.founded ? ([["Founded", String(s.founded)]] as [string, string][]) : []),
    ...(s.status === "acquired" ? ([["Status", "Acquired"]] as [string, string][]) : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-8">
      <Link href="/radar/startups" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" /> All startups
      </Link>
      <header className="mt-6 flex flex-wrap items-start gap-5">
        <span className="relative">
          <Tile s={s} size="xl" />
          {jobs.length > 0 && <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-[3px] border-crema bg-emerald-500" title="Hiring now" />}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl font-bold tracking-tight">{s.title}</h1>
          <p className="mt-1 text-muted">
            {CITIES[s.city].name}, Colombia · {s.sector}
            {s.domain && (
              <>
                {" · "}
                <a href={`https://${s.domain}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
                  {s.domain}
                </a>
              </>
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <StartupTags s={s} />
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-paper px-2 py-1">
          <SaveButton kind="startup" id={s.id} label={s.title} />
          <span className="pr-2 text-sm">Save startup</span>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          {s.about && (
            <section className="rounded-2xl border border-line bg-paper p-6">
              <h2 className="font-display text-xl font-semibold">What they do</h2>
              <p className="mt-3 leading-relaxed text-ink/85">{s.about}</p>
            </section>
          )}
          <section className="mt-8">
            <h2 className="font-display text-2xl font-semibold">
              {jobs.length} open role{jobs.length === 1 ? "" : "s"} in Colombia or remote
            </h2>
            {jobs.length ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {jobs.map((j) => (
                  <JobCard key={j.id} job={j} />
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-2xl border border-dashed border-line p-6 text-muted">
                {s.ats ? "No open roles on their job board right now." : "We can't read their roles automatically yet."}{" "}
                {s.careersUrl && (
                  <a href={s.careersUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-verde underline underline-offset-4">
                    Check their careers page
                  </a>
                )}
              </p>
            )}
          </section>
        </div>
        <aside className="space-y-6">
          <dl className="divide-y divide-line rounded-2xl border border-line bg-paper">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {s.careersUrl && (
            <a href={s.careersUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-2xl border border-line bg-paper px-5 py-4 font-medium hover:border-ink">
              Careers page <Icon name="arrow" className="h-5 w-5" />
            </a>
          )}
          <Link href="/radar/map" className="flex items-center justify-between rounded-2xl border border-line bg-paper px-5 py-4 font-medium hover:border-ink">
            See it on the map <Icon name="map" className="h-5 w-5" />
          </Link>
          {similar.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">More in {s.sector}</h2>
              <ul className="mt-3 space-y-2">
                {similar.map((x) => (
                  <li key={x.id}>
                    <Link href={`/radar/startups/${x.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-paper">
                      <Tile s={x} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{x.title}</span>
                        <span className="block text-xs text-muted">
                          {CITIES[x.city].name} · {jobsFor(x.id).length} roles
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.sources.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Sources</h2>
              <ul className="mt-2 space-y-1 text-xs">
                {s.sources.slice(0, 5).map((u) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noopener noreferrer" className="break-all text-muted underline underline-offset-2 hover:text-ink">
                      {host(u)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
      <SampleNote className="mt-12" />
    </div>
  );
}
