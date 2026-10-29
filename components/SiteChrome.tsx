"use client";

import { usePathname } from "next/navigation";
import { DemoBanner } from "./DemoBanner";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Header, demo banner and footer for every page. The tour and the full-screen map draw their own. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/tour") return <>{children}</>;
  // The App view draws its own header (role switcher, app navigation).
  // Match /app and /app/… only: a bare prefix check would also catch /apply.
  if (pathname === "/app" || pathname.startsWith("/app/")) {
    return (
      <>
        <DemoBanner />
        {children}
      </>
    );
  }
  const fullBleed = false;

  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBanner />
      <Header />
      <main className="flex-1">{children}</main>
      {!fullBleed && <Footer />}
    </div>
  );
}
