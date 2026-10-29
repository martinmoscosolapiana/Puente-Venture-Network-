import type { Bilingual } from "@/types";

/**
 * The three "problem" cards on the website. Fill the placeholders with sourced figures:
 * set `value`, `label` and `source`. A card without a source shows a visible placeholder,
 * never an invented number.
 */
export interface ProblemStat {
  value: string | null;
  label: Bilingual | null;
  source: { name: string; url: string } | null;
}

export const PROBLEM_STATS: ProblemStat[] = [
  {
    value: "30% · 6,2%",
    label: {
      es: "Medellín y Antioquia crean el 30% de las startups de Colombia, pero reciben el 6,2% del capital.",
      en: "Medellín and Antioquia create 30% of Colombia's startups but receive 6.2% of the capital.",
    },
    source: {
      name: "KPMG Colombia Tech Report 2026, vía Ecosistema Startup",
      url: "https://ecosistemastartup.com/medellin-crea-30-de-startups-de-colombia-pero-solo-recibe-62-del-capital/",
    },
  },
  { value: null, label: null, source: null },
  { value: null, label: null, source: null },
];
