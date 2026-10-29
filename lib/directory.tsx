"use client";

import { createContext, useContext, useMemo } from "react";
import type { Directory, MemberPublic, MemberView, PublicDirectory } from "@/types";
import { useDemo } from "./demo";
import { demoDirectory } from "./sample-data";

/*
 * Member data in the browser. The public directory comes from the server with every page.
 * Members-only data: in demo mode it is the fictional sample dataset (no backend needed).
 * Real members-only data would come from /api/directory, which answers only to a signed
 * member session; there is no real login yet, so outside the demo it is null.
 */

interface DirectoryValue {
  pub: PublicDirectory;
  members: Directory | null;
  allPublic: MemberPublic[];
}

const Ctx = createContext<DirectoryValue | null>(null);

export function DirectoryProvider({ pub, preset, children }: { pub: PublicDirectory; preset?: Directory; children: React.ReactNode }) {
  const demo = useDemo();
  const value = useMemo<DirectoryValue>(
    () => ({
      pub,
      members: preset ?? (demo.active ? demoDirectory : null),
      allPublic: [...pub.startups, ...pub.investors, ...pub.incubators],
    }),
    [pub, preset, demo.active],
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
