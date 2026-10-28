import type { FounderState } from "@/components/app/FounderView";
import type { IntroStatus } from "@/components/app/IntroTimeline";
import type { Focus } from "@/components/map/MapView";
import type { DemoView } from "./demo";

/*
 * The walkthrough, as data. Everything on screen is a pure function of (step, ms into step),
 * so pausing, stepping back and restarting always land on the same frame.
 */

export const STEP_DURATIONS = [8500, 11000, 9000, 7000, 10000, 14000, 10000, 8000, 7000]; // 84.5 s in total

export type Scene = "home" | "map" | "dashboard" | "diaspora" | "end";

export interface TourFrame {
  scene: Scene;
  // map
  focus: Focus;
  lineProgress: number;
  gap: boolean;
  selectedMember: string | null;
  // session
  demoActive: boolean;
  view: DemoView;
  showMatches: boolean;
  founder: FounderState;
  investorLit: boolean;
  // cursor
  cursorTarget: string | null;
  /** Time (ms into the step) of the most recent click, if any. */
  lastClick: number | null;
}

interface Beat {
  at: number;
  target: string;
  click?: boolean;
}

/** Cursor moves: it starts travelling at `at`, arrives ~700 ms later, and clicks on arrival. */
const CURSOR: Beat[][] = [
  [{ at: 400, target: "stat" }],
  [{ at: 600, target: "layer-gap" }, { at: 5600, target: "gap-legend" }],
  [{ at: 600, target: "member-cargamula", click: true }, { at: 3800, target: "contact-lock" }],
  [{ at: 500, target: "try-demo", click: true }],
  [{ at: 1200, target: "match-sabanero-ventures", click: true }, { at: 3600, target: "reasons-sabanero-ventures" }],
  [
    { at: 500, target: "match-mariana-pacheco", click: true },
    { at: 2400, target: "request-mariana-pacheco", click: true },
    { at: 4200, target: "intro-note" },
    { at: 9000, target: "intro-send", click: true },
    { at: 10600, target: "intro-timeline" },
  ],
  [{ at: 500, target: "view-investor", click: true }, { at: 3200, target: "mini-map" }],
  [{ at: 600, target: "diaspora-mariana-pacheco" }],
  [],
];

const ARRIVE = 700;
const clicked = (step: number, t: number, target: string) =>
  CURSOR[step].some((b) => b.click && b.target === target && t >= b.at + ARRIVE);

const NOTE_START = 4600;
const NOTE_END = 8600;

export function frameAt(step: number, t: number, note: string, reduce: boolean): TourFrame {
  const beat = [...CURSOR[step]].reverse().find((b) => t >= b.at);
  const clicks = CURSOR[step].filter((b) => b.click && t >= b.at + ARRIVE).map((b) => b.at + ARRIVE);

  const f: TourFrame = {
    scene: "home",
    focus: "colombia",
    lineProgress: 1,
    gap: true,
    selectedMember: null,
    demoActive: false,
    view: "founder",
    showMatches: true,
    founder: { expandedId: null, modalFor: null, note: "", requests: {} },
    investorLit: false,
    cursorTarget: beat?.target ?? null,
    lastClick: clicks.length ? clicks[clicks.length - 1] : null,
  };

  switch (step) {
    case 0:
      f.scene = "home";
      break;
    case 1:
      f.scene = "map";
      f.lineProgress = reduce ? 1 : Math.min(1, Math.max(0, (t - 300) / 4800));
      f.gap = t >= 1300;
      f.focus = t >= 5200 ? "medellin" : "colombia";
      break;
    case 2:
      f.scene = "map";
      f.focus = "medellin";
      f.selectedMember = clicked(2, t, "member-cargamula") ? "cargamula" : null;
      break;
    case 3: {
      const loggedIn = clicked(3, t, "try-demo");
      f.demoActive = loggedIn;
      f.scene = loggedIn && t >= 2600 ? "dashboard" : "map";
      f.focus = "medellin";
      f.selectedMember = f.scene === "map" ? "cargamula" : null;
      f.showMatches = false;
      break;
    }
    case 4:
      f.scene = "dashboard";
      f.demoActive = true;
      f.founder.expandedId = clicked(4, t, "match-sabanero-ventures") ? "sabanero-ventures" : null;
      break;
    case 5: {
      f.scene = "dashboard";
      f.demoActive = true;
      f.founder.expandedId = clicked(5, t, "match-mariana-pacheco") ? "mariana-pacheco" : "sabanero-ventures";
      const sent = clicked(5, t, "intro-send");
      if (clicked(5, t, "request-mariana-pacheco") && !sent) {
        f.founder.modalFor = "mariana-pacheco";
        const typed = reduce ? 1 : Math.min(1, Math.max(0, (t - NOTE_START) / (NOTE_END - NOTE_START)));
        f.founder.note = note.slice(0, Math.round(typed * note.length));
      }
      if (sent) {
        const status: IntroStatus = t >= 12000 ? 1 : 0;
        f.founder.requests = { "mariana-pacheco": status };
      }
      break;
    }
    case 6:
      f.scene = "dashboard";
      f.demoActive = true;
      f.view = clicked(6, t, "view-investor") ? "investor" : "founder";
      f.investorLit = t >= 2400;
      f.founder.expandedId = "mariana-pacheco";
      f.founder.requests = { "mariana-pacheco": 1 };
      break;
    case 7:
      f.scene = "diaspora";
      f.demoActive = true;
      break;
    case 8:
      f.scene = "end";
      f.cursorTarget = null;
      break;
  }
  return f;
}
