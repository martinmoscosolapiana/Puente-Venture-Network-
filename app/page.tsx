"use client";

import { FAQ, FinalCTA, Hero, HowItWorks, TrustSection, WhatIs, WhoFor } from "@/components/site/Sections";

/** The public website. */
export default function Home() {
  return (
    <>
      <Hero />
      <WhatIs />
      <HowItWorks />
      <WhoFor />
      <TrustSection />
      <FAQ />
      <FinalCTA />
    </>
  );
}
