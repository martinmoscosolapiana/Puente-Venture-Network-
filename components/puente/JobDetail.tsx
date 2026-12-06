"use client";

import Link from "next/link";
import { LABELS, formatDate, formatSalary, isFormal, type PJob, type PStartup } from "@/lib/puente/model";
import { CITIES } from "@/lib/radar/data";
import { CONTACT_EMAIL } from "@/lib/config";
import { Icon, Tile } from "@/components/radar/ui";
import { JobFacts, SalaryRange, StartupMini, VerifiedBy, btnPrimary, useTx } from "./bits";
import { PublicJobCard } from "./JobsBoard";
import { WhatsAppShare } from "./WhatsApp";

export function JobDetail({ job, startup, more }: { job: PJob; startup: PStartup; more: PJob[] }) {
  const { tx, locale } = useTx();
  const rows: [string, string | null][] = [
    [tx("Salario", "Salary"), null],
    [tx("Contrato", "Contract"), job.contract_type ? LABELS.contract[job.contract_type][locale] : tx("Sin dato", "Not stated")],
    [
      tx("Salud, pensión y prestaciones", "Health, pension and benefits"),
      job.social_security_paid === true ? tx("Sí, las paga la empresa", "Yes, paid by the employer") : job.social_security_paid === false ? tx("No", "No") : tx("Sin dato", "Not stated"),
    ],
    [tx("Modalidad", "Work mode"), LABELS.mode[job.work_mode][locale]],
    [tx("Inglés", "English"), job.english_required ? LABELS.english[job.english_required][locale] : tx("Sin dato", "Not stated")],
    [tx("Educación", "Education"), job.education_level ? LABELS.education[job.education_level][locale] : tx("Sin dato", "Not stated")],
    [tx("Experiencia", "Experience"), job.no_experience ? tx("No requiere experiencia", "No experience needed") : tx("Revisa la oferta", "See the posting")],
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <Link href="/mapa?tab=empleos" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrowLeft" className="h-4 w-4" /> {tx("Todos los empleos", "All jobs")}
      </Link>

      <header className="mt-4 flex items-start gap-4">
        <Tile s={startup} size="lg" />
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">{job.title}</h1>
          <p className="mt-1 text-muted">
            <Link href={`/startups/${startup.id}`} className="text-ink underline underline-offset-4">
              {startup.title}
            </Link>{" "}
            · {job.location || CITIES[startup.city]?.name}
          </p>
          <StartupMini s={startup} />
        </div>
      </header>

      <div className="mt-5 flex flex-wrap gap-1.5">
        <JobFacts job={job} />
      </div>
      <p className="mt-4 text-xl">
        <SalaryRange job={job} />
      </p>
      <VerifiedBy date={job.verified_at} className="mt-2" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a href={`/api/apply/${encodeURIComponent(job.id)}`} rel="nofollow noopener" target="_blank" className={btnPrimary}>
          {tx(`Aplicar en la página de ${startup.title}`, `Apply on ${startup.title}'s site`)} <Icon name="arrow" className="h-4 w-4" />
        </a>
        <WhatsAppShare
          kind="job"
          id={job.id}
          path={`/empleos/${job.id}`}
          text={[`Mira este empleo en ${startup.title}: ${job.title}`, formatSalary(job) ?? null].filter(Boolean).join(" · ") + "."}
        />
      </div>

      <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-paper">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[16rem_1fr]">
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="text-sm font-medium text-ink">{v ?? <SalaryRange job={job} />}</dd>
          </div>
        ))}
      </dl>
      {isFormal(job) && (
        <p className="mt-3 text-sm text-muted">
          {tx("“Empleo formal” significa contrato laboral con seguridad social y prestaciones pagas.", "“Formal job” means an employment contract with social security and benefits paid.")}
        </p>
      )}

      <aside className="mt-8 rounded-2xl border border-sol/60 bg-sol/10 p-4 text-sm leading-relaxed">
        <p className="font-semibold text-ink">{tx("Cuídate de estafas", "Watch out for scams")}</p>
        <p className="mt-1 text-ink/80">
          {tx(
            "Puente nunca te cobra por aplicar y ninguna startup seria te pide dinero para contratarte. Aplica solo en la página oficial de la empresa. Si alguien te pide un pago, escríbenos a",
            "Puente never charges you to apply, and no serious startup asks for money to hire you. Only apply on the company's official page. If anyone asks you to pay, write to us at",
          )}{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        {job.postedAt && (
          <p className="mt-2 text-xs text-muted">
            {tx("Publicada por la empresa", "Posted by the company")}: {formatDate(job.postedAt.slice(0, 10), locale)}
          </p>
        )}
      </aside>

      {more.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold">{tx(`Más empleos en ${startup.title}`, `More jobs at ${startup.title}`)}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {more.map((j) => (
              <PublicJobCard key={j.id} job={j} startup={startup} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
