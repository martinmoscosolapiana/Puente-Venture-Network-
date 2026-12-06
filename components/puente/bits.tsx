"use client";

import { useId, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { LABELS, formatDate, formatSalary, isFormal, type PJob, type PStartup } from "@/lib/puente/model";
import { Icon, Tag } from "@/components/radar/ui";

/** Spanish/English inline copy for the job-seeker pages. */
export function useTx() {
  const { locale } = useI18n();
  return { locale, tx: (es: string, en: string) => (locale === "es" ? es : en) };
}

export function SalaryRange({ job, className = "" }: { job: Pick<PJob, "salary_min_cop" | "salary_max_cop">; className?: string }) {
  const { tx } = useTx();
  const s = formatSalary(job);
  return s ? <span className={`font-semibold text-ink ${className}`}>{s}</span> : <span className={`text-muted ${className}`}>{tx("Salario no publicado", "Salary not published")}</span>;
}

/** "Empleo formal" with a short explanation people can open by tap or keyboard. */
export function FormalBadge({ job }: { job: Pick<PJob, "contract_type" | "social_security_paid"> }) {
  const { tx } = useTx();
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!isFormal(job)) return null;
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        className="relative z-10 inline-flex items-center gap-1 rounded-md bg-green-soft px-2 py-1 text-xs font-semibold text-verde"
      >
        <Icon name="shield" className="h-3.5 w-3.5" />
        {tx("Empleo formal", "Formal job")}
        <span aria-hidden className="text-[0.65rem] opacity-70">ⓘ</span>
      </button>
      {open && (
        <span id={id} role="tooltip" className="absolute left-0 top-full z-20 mt-1 w-64 rounded-lg border border-line bg-paper p-3 text-xs font-normal leading-relaxed text-ink shadow-lg">
          {tx(
            "Contrato laboral (término indefinido o fijo) con salud, pensión y prestaciones sociales pagas. Lo revisamos en la oferta o con la startup.",
            "An employment contract (permanent or fixed-term) with health, pension and social benefits paid. We check it in the posting or with the startup.",
          )}
        </span>
      )}
    </span>
  );
}

export function VerifiedBy({ date, className = "" }: { date: string | null; className?: string }) {
  const { tx, locale } = useTx();
  if (!date) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-xs text-muted ${className}`}>
      <Icon name="check" className="h-3.5 w-3.5 text-verde" />
      {tx("Verificado por Puente", "Verified by Puente")} · {formatDate(date, locale)}
    </span>
  );
}

export function JobFacts({ job }: { job: PJob }) {
  const { locale } = useTx();
  return (
    <>
      <FormalBadge job={job} />
      {job.contract_type && !isFormal(job) && <Tag>{LABELS.contract[job.contract_type][locale]}</Tag>}
      <Tag>{LABELS.mode[job.work_mode][locale]}</Tag>
      {job.english_required === "none" && <Tag tone="verde">{LABELS.english.none[locale]}</Tag>}
      {job.no_experience && <Tag tone="sol">{locale === "es" ? "Sin experiencia" : "No experience needed"}</Tag>}
    </>
  );
}

/** Small trust line for cards: funding stage and how many roles are open. */
export function StartupMini({ s }: { s: PStartup }) {
  const { tx, locale } = useTx();
  const bits = [s.funding_stage && LABELS.stage[s.funding_stage][locale], s.hiring_now && tx(`Contratando ahora · ${s.open_jobs}`, `Hiring now · ${s.open_jobs}`)].filter(Boolean);
  return bits.length ? <span className="text-xs text-muted">{bits.join(" · ")}</span> : null;
}

export const inputCls = "w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-base text-ink placeholder:text-muted focus:border-verde focus:outline-none focus:ring-2 focus:ring-verde/30";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-full bg-verde px-5 py-3 font-semibold text-on-verde transition-colors hover:bg-verde-hover";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-paper px-5 py-3 font-semibold text-ink transition-colors hover:border-ink";
