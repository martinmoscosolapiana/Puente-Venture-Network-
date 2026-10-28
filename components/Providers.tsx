"use client";

import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import { DemoProvider } from "@/lib/demo";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ children }: { children: React.ReactNode }) {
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
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </DemoProvider>
    </I18nProvider>
  );
}
