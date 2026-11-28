"use client";

import { FAQ, FinalCTA, Hero, HowItWorks, Mentors, TrustSection, WhatIs, WhoFor } from "@/components/site/Sections";

/** The public website. */
export default function Home() {
  return (
    <>
      <Hero />
      <WhatIs />
      <HowItWorks />
      <WhoFor />
      <Mentors />
      <TrustSection />
      <FAQ />
      <FinalCTA />
    </>
  );
}
