"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CONTRACT_TYPES, LABELS, WORK_MODES, isFormal, type ContractType, type PJob, type PStartup, type WorkMode } from "@/lib/puente/model";
import { CITIES } from "@/lib/radar/data";
import { Icon, Tile } from "@/components/radar/ui";
import { JobFacts, SalaryRange, VerifiedBy, inputCls, useTx } from "./bits";
import { TrustLine } from "./TrustBadges";

const SALARY_FLOORS = [0, 1_500_000, 3_000_000, 5_000_000, 8_000_000];

export function PublicJobCard({ job, startup }: { job: PJob; startup: PStartup }) {
  const { tx } = useTx();
  return (
    <article className="lift relative flex flex-col gap-3 rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Tile s={startup} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold leading-tight">
            <Link href={`/empleos/${job.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            <span className="text-ink/80">{startup.title}</span> · {job.location || CITIES[startup.city]?.name}
          </p>
          <TrustLine s={startup} />
        </div>
      </div>
      <SalaryRange job={job} />
      <div className="flex flex-wrap gap-1.5">
        <JobFacts job={job} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <VerifiedBy date={job.verified_at} />
        <span className="flex items-center gap-1 text-sm font-medium">
          {tx("Ver empleo", "View job")} <Icon name="arrow" className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}

export function JobsBoard({ jobs, startups, preset }: { jobs: PJob[]; startups: PStartup[]; preset?: { nonTechOnly?: boolean } }) {
  const { tx, locale } = useTx();
  const byId = useMemo(() => new Map(startups.map((s) => [s.id, s])), [startups]);
  const [q, setQ] = useState("");
  const [floor, setFloor] = useState(0);
  const [contract, setContract] = useState<ContractType | "">("");
  const [mode, setMode] = useState<WorkMode | "">("");
  const [formalOnly, setFormalOnly] = useState(false);
  const [noEnglish, setNoEnglish] = useState(false);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return jobs.filter((j) => {
      const s = byId.get(j.startupId);
      if (!s) return false;
      if (query && !`${j.title} ${s.title} ${j.location}`.toLowerCase().includes(query)) return false;
      // Salary filter: a job qualifies if its published maximum (or minimum) reaches the floor.
      if (floor && (j.salary_max_cop ?? j.salary_min_cop ?? 0) < floor) return false;
      if (contract && j.contract_type !== contract) return false;
      if (mode && j.work_mode !== mode) return false;
      if (formalOnly && !isFormal(j)) return false;
      if (noEnglish && j.english_required !== "none") return false;
      return true;
    });
  }, [jobs, byId, q, floor, contract, mode, formalOnly, noEnglish]);

  const active = [floor, contract, mode, formalOnly, noEnglish, q].filter(Boolean).length;
  const reset = () => {
    setQ("");
    setFloor(0);
    setContract("");
    setMode("");
    setFormalOnly(false);
    setNoEnglish(false);
  };
  const cop = (n: number) => `$${(n / 1e6).toLocaleString("es-CO")} M`;

  return (
    <div className="space-y-5">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="space-y-3 rounded-2xl border border-line bg-paper p-4">
        <label className="block">
          <span className="sr-only">{tx("Buscar empleo", "Search jobs")}</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Cargo, startup o ciudad", "Role, startup or city")} className={inputCls} />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium">{tx("Salario mínimo", "Minimum salary")}</span>
            <select value={floor} onChange={(e) => setFloor(Number(e.target.value))} className={inputCls}>
              {SALARY_FLOORS.map((f) => (
                <option key={f} value={f}>
                  {f ? tx(`Desde ${cop(f)} al mes`, `From ${cop(f)} a month`) : tx("Cualquier salario", "Any salary")}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">{tx("Tipo de contrato", "Contract type")}</span>
            <select value={contract} onChange={(e) => setContract(e.target.value as ContractType | "")} className={inputCls}>
              <option value="">{tx("Todos", "All")}</option>
              {CONTRACT_TYPES.map((c) => (
                <option key={c} value={c}>
                  {LABELS.contract[c][locale]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">{tx("Modalidad", "Work mode")}</span>
            <select value={mode} onChange={(e) => setMode(e.target.value as WorkMode | "")} className={inputCls}>
              <option value="">{tx("Todas", "All")}</option>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {LABELS.mode[m][locale]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={formalOnly} onChange={(e) => setFormalOnly(e.target.checked)} className="h-5 w-5 accent-[var(--verde)]" />
            {tx("Solo empleos formales", "Formal jobs only")}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={noEnglish} onChange={(e) => setNoEnglish(e.target.checked)} className="h-5 w-5 accent-[var(--verde)]" />
            {tx("No requiere inglés", "No English needed")}
          </label>
          {active > 0 && (
            <button type="button" onClick={reset} className="ml-auto text-sm text-muted underline underline-offset-4 hover:text-ink">
              {tx("Quitar filtros", "Clear filters")}
            </button>
          )}
        </div>
      </form>

      <p className="text-sm text-muted" aria-live="polite">
        {list.length === 1 ? tx("1 empleo verificado", "1 verified job") : tx(`${list.length} empleos verificados`, `${list.length} verified jobs`)}
        {preset?.nonTechOnly ? tx(" sin perfil técnico", " in non-tech roles") : ""}
      </p>

      {list.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((j) => (
            <PublicJobCard key={j.id} job={j} startup={byId.get(j.startupId)!} />
          ))}
        </div>
      ) : (
        <EmptyJobs filtered={jobs.length > 0} onReset={reset} />
      )}
    </div>
  );
}

export function EmptyJobs({ filtered, onReset }: { filtered: boolean; onReset?: () => void }) {
  const { tx } = useTx();
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper p-6 text-center">
      {filtered ? (
        <>
          <p className="font-medium">{tx("Ningún empleo coincide con esos filtros.", "No jobs match those filters.")}</p>
          {onReset && (
            <button type="button" onClick={onReset} className="mt-2 text-sm underline underline-offset-4">
              {tx("Quitar filtros", "Clear filters")}
            </button>
          )}
        </>
      ) : (
        <>
          <p className="font-medium">{tx("Estamos verificando las primeras ofertas.", "We're verifying the first openings.")}</p>
          <p className="mt-1 text-sm text-muted">
            {tx(
              "Solo publicamos empleos de startups que revisamos a mano, con la fecha de verificación. Vuelve pronto.",
              "We only publish jobs from startups we've reviewed by hand, with the date we checked. Check back soon.",
            )}
          </p>
        </>
      )}
    </div>
  );
}
