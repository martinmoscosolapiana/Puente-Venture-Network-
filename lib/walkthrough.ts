import type { FeedFilter } from "@/types";

/*
 * The walkthrough, as data. It runs inside one page (/tour): every "screen" is state, not a
 * route. Each step is a short sequence the cursor plays once, then the tour waits for Next.
 * Each step ends in exactly the state the next one starts from. Captions are under
 * walkthrough.captions in the locale files.
 */

export interface WalkState {
  scene: "home" | "map" | "app";
  appView: "home" | "matches" | "investor";
  gap: boolean;
  selectedMember: string | null;
  loggedIn: boolean;
  feedFilter: FeedFilter;
  matchOpen: string | null;
  modal: boolean;
  /** 0–1: how much of the intro note has been typed. */
  typed: number;
  /** null until the intro is sent; then 0 (requested) or 1 (accepted). */
  introStatus: 0 | 1 | null;
  role: "startup" | "investor";
  mentorOpen: boolean;
  end: boolean;
}

export const INITIAL: WalkState = {
  scene: "home",
  appView: "home",
  gap: false,
  selectedMember: null,
  loggedIn: false,
  feedFilter: "all",
  matchOpen: null,
  modal: false,
  typed: 0,
  introStatus: null,
  role: "startup",
  mentorOpen: false,
  end: false,
};

export type Action =
  /** Move the cursor to an element (data-tour="…"); with click, "press" it, then apply set. */
  | { target: string; click?: boolean; set?: Partial<WalkState> }
  /** Change the screen without the cursor. */
  | { set: Partial<WalkState> }
  | { wait: number }
  /** Type the intro note. */
  | { type: true };

export interface WalkStep {
  id: string;
  actions: Action[];
}

/** The top match for the demo founder (Totumo Agro); matched by data in lib/matching.ts. */
export const TOP_MATCH = "sabanero-ventures";

export const WALK_STEPS: WalkStep[] = [
  // 1. The problem, on the public home page.
  { id: "stat", actions: [{ set: { scene: "home" } }] },
  // 2. The public map; switch on the gap view.
  { id: "map", actions: [{ set: { scene: "map" } }, { wait: 450 }, { target: "gap-toggle", click: true, set: { gap: true } }] },
  // 3. A logged-out visitor opens a member: contact details are locked.
  { id: "member", actions: [{ target: "member-cargamula", click: true, set: { selectedMember: "cargamula" } }] },
  // 4. "Try the demo account", in that same locked panel.
  { id: "demo", actions: [{ target: "lock-demo", click: true, set: { loggedIn: true, scene: "app", appView: "home", role: "startup", selectedMember: null } }] },
  // 5. The app's Home feed; filter to deadlines, then point at the countdown.
  { id: "home", actions: [{ wait: 350 }, { target: "feed-filter-deadlines", click: true, set: { feedFilter: "deadlines" } }, { wait: 300 }, { target: "home-deadlines" }] },
  // 6. Matches: open the top match to read its reasons.
  {
    id: "matches",
    actions: [
      { target: "tour-nav-matches", click: true, set: { appView: "matches" } },
      { wait: 350 },
      { target: `match-row-${TOP_MATCH}`, click: true, set: { matchOpen: TOP_MATCH } },
    ],
  },
  // 7. Request an intro; it moves to Accepted (simulated).
  {
    id: "intro",
    actions: [
      { target: "reasons-request", click: true, set: { modal: true } },
      { wait: 350 },
      { type: true },
      { target: "intro-send", click: true, set: { modal: false, introStatus: 0 } },
      { target: "intro-timeline" },
      { wait: 600 },
      { set: { introStatus: 1 } },
    ],
  },
  // 8. The investor's side.
  { id: "investor", actions: [{ target: "tour-role-investor", click: true, set: { role: "investor", appView: "investor" } }] },
  // 9. A diaspora angel and mentor, from the investor view's co-investors abroad.
  { id: "diaspora", actions: [{ target: "abroad-mariana-pacheco", click: true, set: { mentorOpen: true } }] },
  // 10. End card.
  { id: "end", actions: [{ set: { mentorOpen: false, end: true } }] },
];

/** The state at the end of each step: what Back shows, and what the next step starts from. */
export const END_STATES: WalkState[] = WALK_STEPS.reduce<WalkState[]>((acc, step) => {
  let s = acc.length ? acc[acc.length - 1] : INITIAL;
  for (const a of step.actions) {
    if ("set" in a && a.set) s = { ...s, ...a.set };
    if ("type" in a) s = { ...s, typed: 1 };
  }
  return [...acc, s];
}, []);
