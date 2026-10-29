"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Directory, MemberPublic, MemberView, PublicDirectory } from "@/types";
import { useDemo } from "./demo";

/*
 * Member data in the browser. The public directory comes from the server with every page.
 * The members-only directory is fetched from /api/directory, which answers only with a
 * member session cookie. The tour passes a preset member directory (sample data, no contact details).
 */

interface DirectoryValue {
  pub: PublicDirectory;
  members: Directory | null;
  allPublic: MemberPublic[];
}

const Ctx = createContext<DirectoryValue | null>(null);

export function DirectoryProvider({ pub, preset, children }: { pub: PublicDirectory; preset?: Directory; children: React.ReactNode }) {
  const demo = useDemo();
  const [fetched, setFetched] = useState<Directory | null>(null);

  useEffect(() => {
    if (preset || !demo.active) return setFetched(null);
    let cancelled = false;
    const load = () => fetch("/api/directory", { credentials: "same-origin" });
    load()
      // The demo cookie can be missing while the tab still remembers the demo (e.g. a new browser session): renew it once.
      .then(async (r) => (r.status === 401 ? (await fetch("/api/session", { method: "POST" }), load()) : r))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => !cancelled && setFetched(d))
      .catch(() => !cancelled && setFetched(null));
    return () => {
      cancelled = true;
    };
  }, [demo.active, preset]);

  const value = useMemo<DirectoryValue>(
    () => ({ pub, members: preset ?? fetched, allPublic: [...pub.startups, ...pub.investors, ...pub.incubators] }),
    [pub, preset, fetched],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDirectory() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDirectory must be used inside DirectoryProvider");
  return ctx;
}

export function memberViewById(d: Directory | null, id: string): MemberView | undefined {
  if (!d) return undefined;
  return [...d.startups, ...d.investors, ...d.incubators].find((m) => m.id === id);
}
