"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Mock authentication. "Try the demo account" sets a demo session in local state
 * (mirrored to sessionStorage so a refresh keeps it). There is no real login.
 */
export type DemoView = "founder" | "investor";

interface DemoValue {
  active: boolean;
  view: DemoView;
  start: (view?: DemoView) => void;
  end: () => void;
  setView: (v: DemoView) => void;
}

const STORAGE_KEY = "puente.demo";
const DemoContext = createContext<DemoValue | null>(null);

/** The sample founder and sample fund the demo account logs in as. */
export const DEMO_FOUNDER_STARTUP_ID = "totumo-agro";
export const DEMO_INVESTOR_ID = "ladera-ventures";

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

  const start = useCallback((v: DemoView = "founder") => {
    setActive(true);
    setViewState(v);
    persist(v);
  }, []);

  const end = useCallback(() => {
    setActive(false);
    setViewState("founder");
    persist(null);
  }, []);

  const setView = useCallback((v: DemoView) => {
    setViewState(v);
    persist(v);
  }, []);

  const value = useMemo(() => ({ active, view, start, end, setView }), [active, view, start, end, setView]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
