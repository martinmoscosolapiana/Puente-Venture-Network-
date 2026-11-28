"use client";

import { MotionConfig } from "framer-motion";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      {/* "user": framer-motion skips transform animations when the viewer prefers reduced motion. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </I18nProvider>
  );
}
