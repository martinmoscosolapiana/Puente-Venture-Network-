"use client";

import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import { GuidedTourProvider } from "@/components/demo/GuidedTour";
import { DemoProvider } from "@/lib/demo";
import { DemoStoreProvider } from "@/lib/demo-store";
import { DirectoryProvider } from "@/lib/directory";
import type { PublicDirectory } from "@/types";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ pub, children }: { pub: PublicDirectory; children: React.ReactNode }) {
  // The inline script in layout.tsx sets the theme before paint; restore it if a client re-render dropped it.
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme) return;
    let theme: string | null = null;
    try {
      theme = localStorage.getItem("puente.theme");
    } catch {
      /* ignore */
    }
    if (theme !== "light" && theme !== "dark") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    root.dataset.theme = theme;
  }, []);

  return (
    <I18nProvider>
      <DemoProvider>
        {/* "user": framer-motion skips transform animations when the viewer prefers reduced motion. */}
        <DemoStoreProvider>
          <DirectoryProvider pub={pub}>
            <MotionConfig reducedMotion="user">
              <GuidedTourProvider>{children}</GuidedTourProvider>
            </MotionConfig>
          </DirectoryProvider>
        </DemoStoreProvider>
      </DemoProvider>
    </I18nProvider>
  );
}
