"use client";

import { NetworkMapSection } from "@/components/site/NetworkMapSection";
import { Ecosystem, FAQ, FinalCTA, Hero, HowItWorks, Problem, TrustSection, WhoFor } from "@/components/site/Sections";

/** The public website: sales-led, no private information. */
export default function Home() {
  return (
    <>
      <Hero />
      <NetworkMapSection />
      <Problem />
      <HowItWorks />
      <WhoFor />
      <TrustSection />
      <Ecosystem />
      <FAQ />
      <FinalCTA />
    </>
  );
}
