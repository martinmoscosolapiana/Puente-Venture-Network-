"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { RefCapture } from "./puente/RefCapture";
import { WhatsAppChannelCta } from "./puente/WhatsApp";

/** Header and footer for every page. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  // Puente Radar (private) and the admin bring their own shells.
  const path = usePathname() ?? "";
  if (path.startsWith("/radar") || path.startsWith("/admin")) return <>{children}</>;
  // The Radar map fills the screen below the header; its panel carries the privacy and contact links.
  const app = path === "/mapa";
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-paper focus:px-3 focus:py-2 focus:text-ink focus:shadow">
        Skip to content
      </a>
      <RefCapture />
      <Header />
      <main id="main" className="flex-1">{children}</main>
      {!app && <WhatsAppChannelCta />}
      {!app && <Footer />}
    </div>
  );
}
