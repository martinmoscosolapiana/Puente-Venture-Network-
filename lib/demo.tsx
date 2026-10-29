"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_FOUNDER_STARTUP_ID } from "./demo-ids";

export { DEMO_FOUNDER_STARTUP_ID, DEMO_INVESTOR_ID } from "./demo-ids";

/**
 * Mock authentication. "Try the demo account" asks /api/session for a signed demo cookie
 * and mirrors the state in sessionStorage so a refresh keeps it. There is no real login.
 */
export type DemoView = "founder" | "investor";

interface DemoValue {
  active: boolean;
  view: DemoView;
  /** The demo account's id, used to remember filters per user. */
  userId: string | null;
  start: (view?: DemoView) => Promise<void>;
  end: () => void;
  setView: (v: DemoView) => void;
}

const STORAGE_KEY = "puente.demo";
const DemoContext = createContext<DemoValue | null>(null);


export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  const [view, setViewState] = useState<DemoView>("founder");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved === "founder" || saved === "investor") {
        setActive(true);
        setViewState(saved);
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  const persist = (v: DemoView | null) => {
    try {
      if (v) sessionStorage.setItem(STORAGE_KEY, v);
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const start = useCallback(async (v: DemoView = "founder") => {
    await fetch("/api/session", { method: "POST" }).catch(() => undefined);
    setActive(true);
    setViewState(v);
    persist(v);
  }, []);

  const end = useCallback(() => {
    fetch("/api/session", { method: "DELETE" }).catch(() => undefined);
    setActive(false);
    setViewState("founder");
    persist(null);
  }, []);

  const setView = useCallback((v: DemoView) => {
    setViewState(v);
    persist(v);
  }, []);

  const value = useMemo(
    () => ({ active, view, userId: active ? DEMO_FOUNDER_STARTUP_ID : null, start, end, setView }),
    [active, view, start, end, setView],
  );
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
