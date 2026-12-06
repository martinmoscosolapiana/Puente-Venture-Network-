import type { Metadata } from "next";
import { RadarShell } from "@/components/radar/Shell";

export const metadata: Metadata = {
  title: { default: "Puente Radar", template: "%s · Puente Radar" },
  description: "Private: Colombian startups and the roles they have open.",
  robots: { index: false, follow: false, nocache: true },
};

export default function RadarLayout({ children }: { children: React.ReactNode }) {
  return <RadarShell>{children}</RadarShell>;
}
