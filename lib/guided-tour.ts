import { DEMO_INVESTOR_ID } from "./demo-ids";
import type { Role } from "./demo-store";

/*
 * The demo tour, as data: 7 short steps that each *do* something in the live app.
 * A step's clock starts once its page is showing. Each beat moves the cursor to an element
 * (data-demo="…"), optionally "clicks" it, and runs an action. Captions are under
 * demoTour.captions in the locale files (12 words or fewer).
 */

export interface TourCtx {
  go: (url: string) => void;
  setRole: (r: Role) => void;
  setInvestor: (id: string) => void;
  setIntro: (conversationId: string, status: "pending" | "accepted") => void;
}

/** One element (data-demo="…"), or alternatives tried in order (e.g. a panel that is collapsed on phones). */
export type Target = string | string[];

export interface Beat {
  /** ms after the step's page is ready */
  at: number;
  target?: Target;
  /** Show a click ripple on arrival; the action runs on the click. */
  click?: boolean;
  run?: (c: TourCtx) => void;
}

export interface TourStep {
  id: string;
  /** ms; null = the last step, which waits for the viewer */
  duration: number | null;
  /** Page to open when the step starts (null: stay where we are). */
  route: string | null;
  setup?: { role?: Role; investorId?: string; reset?: (c: TourCtx) => void };
  /** If this element isn't seen within 1 s of the page being ready, the step is skipped. */
  mustFind?: Target;
  beats: Beat[];
  /** Centred card instead of a spotlight. */
  card?: boolean;
}

const FILTERED = "/app/investor?view=feed&stage=seed&sector=fintech&raising=yes&city=Medell%C3%ADn";

export const TOUR_STEPS: TourStep[] = [
  { id: "welcome", duration: 3000, route: "/", card: true, beats: [] },
  {
    id: "investorMap",
    duration: 6000,
    route: "/app/startup/investors",
    setup: { role: "startup", investorId: DEMO_INVESTOR_ID },
    mustFind: "role-investor",
    beats: [
      { at: 300, target: "role-investor", click: true, run: (c) => (c.setRole("investor"), c.go("/app/investor?view=map&fresh=1")) },
      { at: 1600, target: "discover-map" },
    ],
  },
  {
    id: "filters",
    duration: 6000,
    route: "/app/investor?view=feed&fresh=1",
    setup: { role: "investor", investorId: DEMO_INVESTOR_ID },
    mustFind: "feed-results",
    beats: [
      { at: 300, target: ["filter-sector", "filters-toggle"] },
      { at: 1300, target: ["filter-sector", "filters-toggle"], click: true, run: (c) => c.go(FILTERED) },
      { at: 3000, target: "feed-results" },
    ],
  },
  {
    id: "profile",
    duration: 6000,
    route: FILTERED,
    setup: { role: "investor", investorId: DEMO_INVESTOR_ID },
    mustFind: "card-telar-finanzas",
    beats: [
      { at: 300, target: "card-telar-finanzas", click: true, run: (c) => c.go("/app/investor/startups/telar-finanzas") },
      { at: 2200, target: "profile-metrics" },
      { at: 4200, target: "profile-round" },
    ],
  },
  {
    id: "inbox",
    duration: 6000,
    route: "/app/investor/inbox?c=c-ladera-telar",
    setup: { role: "investor", investorId: DEMO_INVESTOR_ID, reset: (c) => c.setIntro("c-ladera-telar", "pending") },
    mustFind: "intro-actions",
    beats: [
      { at: 300, target: "inbox-list" },
      { at: 1500, target: "intro-accept", click: true, run: (c) => c.setIntro("c-ladera-telar", "accepted") },
      { at: 3200, target: "intro-actions" },
    ],
  },
  {
    id: "firm",
    duration: 6000,
    route: "/app/startup/investors/a16z",
    setup: { role: "startup", investorId: DEMO_INVESTOR_ID },
    mustFind: "profile-header",
    beats: [
      { at: 200, target: "profile-header" },
      { at: 1900, run: (c) => (c.setRole("investor"), c.setInvestor("a16z"), c.go("/app/investor/inbox?c=c-a16z-nomina")) },
      { at: 2200, target: "inbox-list" },
      { at: 3900, run: (c) => c.go("/app/investor?view=map&fresh=1") },
      { at: 4200, target: "abroad" },
    ],
  },
  { id: "close", duration: null, route: null, card: true, beats: [] },
];

/** Where "Skip" and "Explore the app" land: the Investor view, free to explore. */
export const EXPLORE_URL = "/app/investor?view=feed&fresh=1";

/** Total running time of the timed steps (the last step waits for the viewer). */
export const TOUR_LENGTH_MS = TOUR_STEPS.reduce((n, s) => n + (s.duration ?? 0), 0);
