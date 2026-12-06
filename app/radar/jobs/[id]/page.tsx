import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, JobCard, SaveButton, SampleNote, Tag, Tile, btnPrimary } from "@/components/radar/ui";
import { CITIES, FUNCTIONS, JOBS, fnLabel, jobById, jobsFor, posted, startupById } from "@/lib/radar/data";

export function generateStaticParams() {
  return JOBS.map((j) => ({ id: j.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const j = jobById((await params).id);
  const s = j && startupById(j.startupId);
  return { title: j && s ? `${j.title} at ${s.title}` : "Role" };
}

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const job = jobById((await params).id);
  if (!job) notFound();
  const s = startupById(job.startupId)!;
  const fn = FUNCTIONS.find((f) => f.key === job.fn)!;
  const more = jobsFor(s.id).filter((j) => j.id !== job.id);
  const similar = JOBS.filter((j) => j.fn === job.fn && j.startupId !== s.id).slice(0, 3);
  const facts: [string, string][] = [
    ["Location", job.location || CITIES[s.city].name],
    ["Work mode", job.mode],
    ["Type", job.type],
    ["Function", fnLabel(job.fn)],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-8">
      <Link href="/radar" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" /> All roles
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <Link href={`/radar/startups/${s.id}`} className="inline-flex items-center gap-3 hover:underline">
            <Tile s={s} />
            <span>
              <span className="block font-semibold">{s.title}</span>
              <span className="block text-sm text-muted">
                {s.sector}
                {s.stage !== "Unknown" ? ` · ${s.stage}` : ""}
              </span>
            </span>
          </Link>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight">{job.title}</h1>
          <p className="mt-2 text-muted">{posted(job.daysAgo)}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Tag>{fnLabel(job.fn)}</Tag>
            <Tag>{job.mode}</Tag>
            <Tag>{job.type}</Tag>
          </div>

          <article className="mt-8 space-y-6 rounded-2xl border border-line bg-paper p-6 leading-relaxed">
            {s.about && (
              <section>
                <h2 className="font-display text-xl font-semibold">About {s.title}</h2>
                <p className="mt-2 text-ink/85">{s.about}</p>
              </section>
            )}
            <section>
              <h2 className="font-display text-xl font-semibold">The role</h2>
              <p className="mt-2 text-ink/85">
                {fn.blurb} The full description, requirements and pay are on {s.title}&apos;s job board.
              </p>
              <a href={job.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-verde underline underline-offset-4">
                Read the full job description <Icon name="arrow" className="h-4 w-4" />
              </a>
            </section>
            <section>
              <h2 className="font-display text-xl font-semibold">What to ask before you apply</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-ink/85">
                <li>What contract is it: término indefinido, fijo, or prestación de servicios?</li>
                <li>Is the salary integral, and are prima, cesantías and vacations on top?</li>
                <li>How much runway does the company have, and when is the next raise?</li>
              </ul>
              <Link href="/radar/guide/contracts-in-colombia" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-verde underline underline-offset-4">
                Read the guide on contracts <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </section>
          </article>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <div className="rounded-2xl border border-line bg-paper p-5">
            <a href={job.url} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} w-full`}>
              Apply on their job board <Icon name="arrow" className="h-4 w-4" />
            </a>
            <div className="mt-3 flex items-center justify-center gap-1 text-sm">
              <SaveButton kind="job" id={job.id} label={job.title} /> Save for later
            </div>
            <dl className="mt-4 divide-y divide-line border-t border-line">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {more.length > 0 && (
            <Link href={`/radar/startups/${s.id}`} className="flex items-center justify-between rounded-2xl border border-line bg-paper px-5 py-4 text-sm font-medium hover:border-ink">
              {more.length} more role{more.length === 1 ? "" : "s"} at {s.title} <Icon name="arrow" className="h-4 w-4" />
            </Link>
          )}
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold">Similar roles</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {similar.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
        </section>
      )}
      <SampleNote className="mt-12" />
    </div>
  );
}
