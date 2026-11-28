"use client";

import { DifferentStrip, Events, FAQ, FinalCTA, Hero, HowItWorks, Mentors, TrustSection, WhatYouGet } from "@/components/site/Sections";

/** The public website. Backgrounds alternate white / deep green / cream for rhythm. */
export default function Home() {
  return (
    <>
      <Hero />
      <DifferentStrip />
      <WhatYouGet />
      <HowItWorks />
      <Mentors />
      <Events />
      <TrustSection />
      <FAQ />
      <FinalCTA />
    </>
  );
}
