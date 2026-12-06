/**
 * Puente's public data model: radar startups and jobs, plus the trust fields people need to judge
 * a startup job (salary, contract, social security, funding, verification dates).
 * Base facts come from the research files in lib/radar; everything verified by hand is layered on
 * top from the database (see lib/puente/catalog.ts). Unknown values stay null; never guess.
 */
import type { Job, Startup } from "@/lib/radar/data";

export const CONTRACT_TYPES = ["indefinido", "fijo", "prestacion_servicios", "practicas"] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

export const WORK_MODES = ["presencial", "hibrido", "remoto"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const ENGLISH_LEVELS = ["none", "basic", "intermediate", "advanced"] as const;
export type EnglishLevel = (typeof ENGLISH_LEVELS)[number];

export const EDUCATION_LEVELS = ["bachillerato", "tecnico", "profesional"] as const;
export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

export const FUNDING_STAGES = ["pre-seed", "seed", "serie_a", "serie_b+"] as const;
export type FundingStage = (typeof FUNDING_STAGES)[number];

/** Recognisable job families. The first eight are non-tech, for "Tu primer empleo startup". */
export const CATEGORIES = [
  "atencion_cliente",
  "ventas",
  "operaciones",
  "logistica",
  "finanzas",
  "marketing",
  "talento_humano",
  "administracion",
  "ingenieria",
  "datos",
  "producto",
  "diseno",
] as const;
export type Category = (typeof CATEGORIES)[number];
export const NON_TECH: Category[] = ["atencion_cliente", "ventas", "operaciones", "logistica", "finanzas", "marketing", "talento_humano", "administracion"];

type L = { es: string; en: string };
export const LABELS = {
  contract: {
    indefinido: { es: "Término indefinido", en: "Permanent contract" },
    fijo: { es: "Término fijo", en: "Fixed-term contract" },
    prestacion_servicios: { es: "Prestación de servicios", en: "Contractor (prestación de servicios)" },
    practicas: { es: "Contrato de prácticas", en: "Internship contract" },
  } satisfies Record<ContractType, L>,
  mode: {
    presencial: { es: "Presencial", en: "On-site" },
    hibrido: { es: "Híbrido", en: "Hybrid" },
    remoto: { es: "Remoto", en: "Remote" },
  } satisfies Record<WorkMode, L>,
  english: {
    none: { es: "No requiere inglés", en: "No English needed" },
    basic: { es: "Inglés básico", en: "Basic English" },
    intermediate: { es: "Inglés intermedio", en: "Intermediate English" },
    advanced: { es: "Inglés avanzado", en: "Advanced English" },
  } satisfies Record<EnglishLevel, L>,
  education: {
    bachillerato: { es: "Bachillerato", en: "High school" },
    tecnico: { es: "Técnico / tecnólogo (SENA)", en: "Technical degree (SENA)" },
    profesional: { es: "Profesional", en: "University degree" },
  } satisfies Record<EducationLevel, L>,
  stage: {
    "pre-seed": { es: "Pre-semilla", en: "Pre-seed" },
    seed: { es: "Semilla (seed)", en: "Seed" },
    serie_a: { es: "Serie A", en: "Series A" },
    "serie_b+": { es: "Serie B o más", en: "Series B+" },
  } satisfies Record<FundingStage, L>,
  category: {
    atencion_cliente: { es: "Atención al cliente", en: "Customer service" },
    ventas: { es: "Ventas", en: "Sales" },
    operaciones: { es: "Operaciones", en: "Operations" },
    logistica: { es: "Logística", en: "Logistics" },
    finanzas: { es: "Finanzas y contabilidad", en: "Finance & accounting" },
    marketing: { es: "Marketing", en: "Marketing" },
    talento_humano: { es: "Talento humano", en: "People & HR" },
    administracion: { es: "Administración", en: "Administration" },
    ingenieria: { es: "Ingeniería y software", en: "Engineering" },
    datos: { es: "Datos", en: "Data" },
    producto: { es: "Producto", en: "Product" },
    diseno: { es: "Diseño", en: "Design" },
  } satisfies Record<Category, L>,
};

export type PStartup = Startup & {
  funding_stage: FundingStage | null;
  last_round_amount_usd: number | null;
  last_round_date: string | null;
  investors: string[];
  accelerators: string[];
  team_size_range: string | null;
  founded_year: number | null;
  verified_by_puente_date: string | null;
  status_note: string | null;
  status_note_date: string | null;
  hiring_now: boolean;
  open_jobs: number;
  manual: boolean;
};

export type PJob = Job & {
  salary_min_cop: number | null;
  salary_max_cop: number | null;
  contract_type: ContractType | null;
  social_security_paid: boolean | null;
  work_mode: WorkMode;
  english_required: EnglishLevel | null;
  category: Category;
  education_level: EducationLevel | null;
  no_experience: boolean;
  verified_at: string | null;
  /** Hidden by an admin: kept in /admin and /radar, never shown publicly. */
  hidden?: boolean;
  manual: boolean;
};

/** "Empleo formal": a labour contract (indefinido or fijo) with salud, pensión and prestaciones paid. */
export const isFormal = (j: Pick<PJob, "contract_type" | "social_security_paid">) => (j.contract_type === "indefinido" || j.contract_type === "fijo") && j.social_security_paid === true;
export const hasSalary = (j: Pick<PJob, "salary_min_cop" | "salary_max_cop">) => j.salary_min_cop != null || j.salary_max_cop != null;

const cop = (n: number) => `$${Math.round(n).toLocaleString("es-CO")}`;
/** "$3.500.000 – $4.500.000 COP/mes" */
export function formatSalary(j: Pick<PJob, "salary_min_cop" | "salary_max_cop">) {
  const { salary_min_cop: a, salary_max_cop: b } = j;
  if (a != null && b != null && a !== b) return `${cop(a)} – ${cop(b)} COP/mes`;
  if (a != null || b != null) return `${cop((a ?? b)!)} COP/mes`;
  return null;
}
export const formatUsd = (n: number) => (n >= 1e6 ? `US$${(n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })}M` : `US$${Math.round(n / 1e3)}K`);

const MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2024-02-14" → "14 feb 2024"; "2024-02" → "feb 2024"; "2024" → "2024". */
export function formatDate(d: string | null, locale: "es" | "en" = "es") {
  if (!d) return null;
  const [y, m, day] = d.split("-").map(Number);
  const months = locale === "es" ? MONTHS_ES : MONTHS_EN;
  if (!m) return String(y);
  return day ? `${day} ${months[m - 1]} ${y}` : `${months[m - 1]} ${y}`;
}

/** Map the job-board function and title to a recognisable category. */
export function categoryOf(job: Job): Category {
  const t = job.title.toLowerCase();
  if (/log[ií]stic|supply|bodega|almac[eé]n|despach|warehouse|courier|conductor|delivery|ruta|fleet|flota/.test(t)) return "logistica";
  if (/people|talent|recruit|reclut|rrhh|recursos humanos|human|selecci[oó]n|hr\b|n[oó]mina|payroll/.test(t)) return "talento_humano";
  if (/admin|asistente|assistant|office|recepci|legal|abogad|compliance|cumplimiento/.test(t)) return "administracion";
  if (/data|datos|analytics|bi\b|machine learning|scientist/.test(t) && job.fn === "engineering") return "datos";
  switch (job.fn) {
    case "engineering":
      return /data|datos/.test(t) ? "datos" : "ingenieria";
    case "product":
      return "producto";
    case "design":
      return "diseno";
    case "sales":
      return "ventas";
    case "marketing":
      return "marketing";
    case "customer":
      return "atencion_cliente";
    case "finance":
      return "finanzas";
    default:
      return "operaciones";
  }
}

export const workModeOf = (job: Job): WorkMode => (job.mode === "Remote" ? "remoto" : job.mode === "Hybrid" ? "hibrido" : "presencial");
/** Only derived from the posting title: internships, apprenticeships and trainee roles. */
export const noExperienceOf = (job: Job) => /intern|práctica|practicante|pasant|aprendiz|trainee|sin experiencia/i.test(job.title);

/** "Bogotá, Distrito Capital de Bogotá, Colombia, Colombia" → "Bogotá, Colombia". */
export function cleanLocation(loc: string) {
  const parts = loc.split(/[,;|]/).map((p) => p.trim()).filter((p) => p && !/^distrito capital/i.test(p));
  const seen = new Set<string>();
  const out = parts.filter((p) => {
    const k = p.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return (out.length > 2 ? [out[0], out[out.length - 1]] : out).join(", ");
}
