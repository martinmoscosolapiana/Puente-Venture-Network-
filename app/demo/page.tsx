"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDemo } from "@/lib/demo";
import { useDemoStore } from "@/lib/demo-store";

/** Entry point for demo mode: turns it on from a clean state and opens the tour's start screen. */
export default function DemoPage() {
  const demo = useDemo();
  const store = useDemoStore();
  const router = useRouter();

  useEffect(() => {
    demo.start("founder");
    store.reset();
    router.replace("/tour");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
