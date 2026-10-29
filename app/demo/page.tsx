"use client";

import { useEffect } from "react";
import { useGuidedTour } from "@/components/demo/GuidedTour";
import { useDemo } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";

/**
 * Entry point for demo mode: turns it on, starts from a clean state and starts the tour at once.
 * Renders nothing; the tour's first step opens the website behind it.
 */
export default function DemoPage() {
  const demo = useDemo();
  const store = useDemoStore();
  const tour = useGuidedTour();

  useEffect(() => {
    demo.start("founder");
    store.reset();
    tour.start(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
