import type { Conversation } from "./sample-data";
import { DEMO_INVESTOR_ID } from "./demo-ids";
import type { Role } from "./demo-store";

/*
 * The demo tour, as data: 12 steps, moved on with Next by default (Autoplay optional).
 * Each step opens a page, spotlights one element (data-demo="…") and explains it. "Try it"
 * steps wait for the viewer to do the action themselves; Next (or Autoplay) does it for them.
 * Copy is under demoTour.steps.<id> in the locale files.
 */

export interface TourCtx {
  go: (url: string) => void;
  setRole: (r: Role) => void;
  setInvestor: (id: string) => void;
  setIntro: (conversationId: string, status: "pending" | "accepted") => void;
}

/** What a "Try it" step can check to know the viewer has done it. */
export interface TourState {
  pathname: string;
  params: URLSearchParams;
  conversations: Conversation[];
}

/** One element, or alternatives tried in order (e.g. a filter that sits in a collapsed panel on phones). */
export type Target = string | string[];

export interface TourStep {
  id: string;
  /** Page to open when the step starts (null: stay). */
  route: string | null;
  setup?: { role?: Role; investorId?: string; reset?: (c: TourCtx) => void };
  /** Element to spotlight. None: a full-screen card. */
  target?: Target;
  /** Full-screen card layout ("how" shows the three-step diagram). */
  card?: "intro" | "how" | "close";
  tryIt?: {
    /** The element the viewer should click (spotlighted while waiting). */
    target: Target;
    done: (s: TourState) => boolean;
    /** What Next / Autoplay does instead of the viewer. */
    doIt: (c: TourCtx) => void;
  };
  /** Optional link inside the card. */
  link?: { href: string; labelKey: string };
}

export const FILTERED = "/app/investor?view=feed&stage=seed&sector=fintech&raising=yes&city=Medell%C3%ADn";
const PRE_FILTERED = "/app/investor?view=feed&stage=seed&sector=fintech&raising=yes&fresh=1";
const ladera = { role: "investor" as const, investorId: DEMO_INVESTOR_ID };

export const TOUR_STEPS: TourStep[] = [
  { id: "intro", route: "/", card: "intro" },
  { id: "how", route: "/", card: "how" },
  {
    id: "roles",
    route: "/app/startup/investors",
    setup: { role: "startup", investorId: DEMO_INVESTOR_ID },
    target: "role-switcher",
    tryIt: {
      target: "role-investor",
      done: (s) => s.pathname.startsWith("/app/investor"),
      doIt: (c) => (c.setRole("investor"), c.go("/app/investor?view=feed&fresh=1")),
    },
  },
  { id: "map", route: "/app/investor?view=map&fresh=1", setup: ladera, target: "map-area" },
  {
    id: "filters",
    route: PRE_FILTERED,
    setup: ladera,
    target: ["filter-city", "filters-toggle"],
    tryIt: {
      target: ["filter-city-Medellín", "filters-toggle"],
      done: (s) => s.params.get("city") === "Medellín",
      doIt: (c) => c.go(FILTERED),
    },
  },
  {
    id: "cards",
    route: FILTERED,
    setup: ladera,
    target: "card-telar-finanzas",
    tryIt: {
      target: "card-telar-finanzas",
      done: (s) => s.pathname === "/app/investor/startups/telar-finanzas",
      doIt: (c) => c.go("/app/investor/startups/telar-finanzas"),
    },
  },
  { id: "profile", route: "/app/investor/startups/telar-finanzas", setup: ladera, target: "profile-overview" },
  {
    id: "inbox",
    route: "/app/investor/inbox?c=c-ladera-telar",
    setup: { ...ladera, reset: (c) => c.setIntro("c-ladera-telar", "pending") },
    target: "intro-actions",
    tryIt: {
      target: "intro-accept",
      done: (s) => s.conversations.find((x) => x.id === "c-ladera-telar")?.intro?.status === "accepted",
      doIt: (c) => c.setIntro("c-ladera-telar", "accepted"),
    },
  },
  { id: "pipeline", route: "/app/investor/pipeline", setup: ladera, target: "pipeline" },
  { id: "startup", route: "/app/startup/investors", setup: { role: "startup" }, target: "investor-list" },
  {
    id: "firm",
    route: "/app/investor?view=map&fresh=1",
    setup: { role: "investor", investorId: "a16z" },
    target: "abroad",
    link: { href: "/app/investor/inbox?c=c-a16z-nomina", labelKey: "demoTour.firmInbox" },
  },
  { id: "close", route: null, card: "close" },
];

/** Where "Skip" and "Explore the app" land: the Investor view, free to explore. */
export const EXPLORE_URL = "/app/investor?view=feed&fresh=1";

/** Time per step in Autoplay. */
export const AUTOPLAY_MS = 7000;
