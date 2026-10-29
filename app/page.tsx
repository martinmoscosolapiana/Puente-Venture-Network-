"use client";

import { Ecosystem, FAQ, FinalCTA, Hero, HowItWorks, MapPreview, Problem, TrustSection, WhoFor } from "@/components/site/Sections";

/** The public website: sales-led, no private information. */
export default function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <HowItWorks />
      <WhoFor />
      <TrustSection />
      <MapPreview />
      <Ecosystem />
      <FAQ />
      <FinalCTA />
    </>
  );
}
