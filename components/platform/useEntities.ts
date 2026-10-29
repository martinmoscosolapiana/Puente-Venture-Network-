"use client";

import { useMemo } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { a16zProfile, demoInvestors, demoStartups } from "@/lib/sample-data";
import type { InvestorMemberView, StartupMemberView } from "@/types";

/** Startups as the demo sees them, with the demo founder's profile edits applied. */
export function useStartups(): StartupMemberView[] {
  const { startupId, edits } = useDemoStore();
  return useMemo(
    () =>
      demoStartups.map((s) =>
        s.id !== startupId
          ? s
          : {
              ...s,
              description: edits.pitch ?? s.description,
              raising: edits.raising ?? s.raising,
              members: {
                ...s.members,
                highlight: edits.highlight ?? s.members.highlight,
                roundSizeUSD: edits.roundSizeUSD !== undefined ? edits.roundSizeUSD : s.members.roundSizeUSD,
              },
            },
      ),
    [startupId, edits],
  );
}

/** Investors and mentors, plus the a16z demo profile (demo mode only; tagged, not a member). */
export function useInvestors(): InvestorMemberView[] {
  return useMemo(() => [...demoInvestors, a16zProfile], []);
}

export function useStartup(id: string) {
  return useStartups().find((s) => s.id === id);
}

export function useInvestor(id: string) {
  return useInvestors().find((i) => i.id === id);
}
