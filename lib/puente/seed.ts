/**
 * Seed trust data for the first 10 startups. Only facts with a source in the research notes are filled;
 * everything else is null and listed in SEED_TODO.md. Nothing here is "verified by Puente": that date is set
 * by a person in /admin after checking with the startup, and until then their jobs stay off the public board.
 */
import type { FundingStage } from "./model";

export type StartupSeed = {
  funding_stage: FundingStage | null;
  last_round_amount_usd: number | null;
  last_round_date: string | null;
  investors: string[];
  accelerators: string[];
  team_size_range: string | null;
  founded_year: number | null;
  /** Why each value is believed, so it can be re-checked. */
  notes: string;
};

export const SEED: Record<string, StartupSeed> = {
  bold: {
    funding_stage: "serie_b+",
    last_round_amount_usd: 50_000_000,
    last_round_date: "2024-02",
    investors: [],
    accelerators: [],
    team_size_range: null,
    founded_year: 2019,
    notes: "US$50M Series C reported Feb 2024 (Forbes Colombia). A later US$40M round is reported without a date: check which is the latest.",
  },
  habi: {
    funding_stage: "serie_b+",
    last_round_amount_usd: 200_000_000,
    last_round_date: "2022-05",
    investors: [],
    accelerators: [],
    team_size_range: null,
    founded_year: 2019,
    notes: "US$200M Series C, unicorn status, May 2022 (Bloomberg Línea).",
  },
  addi: {
    funding_stage: "serie_b+",
    last_round_amount_usd: 86_000_000,
    last_round_date: null,
    investors: ["Synergos", "BTG Pactual"],
    accelerators: [],
    team_size_range: null,
    founded_year: null,
    notes: "US$86M Series D with Synergos and BTG Pactual (Portafolio). Round date and founding year not confirmed.",
  },
  siigo: {
    funding_stage: null,
    last_round_amount_usd: null,
    last_round_date: null,
    investors: ["Accel-KKR"],
    accelerators: [],
    team_size_range: null,
    founded_year: null,
    notes: "Private-equity backed (Accel-KKR); not a venture stage. Acquired Aspel (MX), Kame and Bsale (CL).",
  },
  simetrik: {
    funding_stage: "serie_b+",
    last_round_amount_usd: null,
    last_round_date: null,
    investors: [],
    accelerators: ["Y Combinator"],
    team_size_range: null,
    founded_year: 2018,
    notes: "YC W18. Series B reported as US$55M or US$30M (sources conflict), extended in 2025.",
  },
  rappi: {
    funding_stage: "serie_b+",
    last_round_amount_usd: 100_000_000,
    last_round_date: "2025",
    investors: [],
    accelerators: ["Y Combinator"],
    team_size_range: null,
    founded_year: 2015,
    notes: "US$100M in 2025 per KPMG Colombia Tech Report (El Colombiano). YC company page.",
  },
  truora: {
    funding_stage: "serie_a",
    last_round_amount_usd: 15_000_000,
    last_round_date: "2022",
    investors: [],
    accelerators: ["Y Combinator"],
    team_size_range: null,
    founded_year: 2018,
    notes: "YC W19. US$15M Series A, 2022 (Valora Analitik).",
  },
  yuno: {
    funding_stage: "serie_b+",
    last_round_amount_usd: 45_000_000,
    last_round_date: "2026-08-12",
    investors: [],
    accelerators: [],
    team_size_range: null,
    founded_year: null,
    notes: "US$45M Series B on 12 Aug 2026 (FinTech Global).",
  },
  cobre: {
    funding_stage: "serie_a",
    last_round_amount_usd: 13_000_000,
    last_round_date: "2023-10",
    investors: [],
    accelerators: [],
    team_size_range: null,
    founded_year: 2019,
    notes: "US$13M, Oct 2023 (TechCrunch). A later US$35M raise is cited by one source: check whether it was a Series B.",
  },
  finkargo: {
    funding_stage: "serie_a",
    last_round_amount_usd: null,
    last_round_date: null,
    investors: [],
    accelerators: [],
    team_size_range: null,
    founded_year: null,
    notes: "A US$95M total appears in one aggregator only and likely includes debt. No round amount confirmed.",
  },
};
