"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/puente/track";

/**
 * Embajador referral links look like /empleos/bold-123?ref=CODE. We keep the code in a first-party
 * cookie for 30 days so a later "Aplicar" click can be credited, and record one ref_click per visit.
 */
export function RefCapture() {
  const pathname = usePathname();
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref");
    if (!code || !/^[A-Za-z0-9_-]{3,32}$/.test(code)) return;
    document.cookie = `puente_ref=${code}; Max-Age=${60 * 60 * 24 * 30}; Path=/; SameSite=Lax`;
    const job = pathname.startsWith("/empleos/") ? pathname.split("/")[2] : null;
    track("ref_click", { code, job, path: pathname });
  }, [pathname]);
  return null;
}
