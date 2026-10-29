"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDemoStore } from "@/lib/demo-store";

/** /app opens the current role's home. */
export default function AppHome() {
  const { role } = useDemoStore();
  const router = useRouter();
  useEffect(() => {
    router.replace(role === "investor" ? "/app/investor" : "/app/startup");
  }, [role, router]);
  return null;
}
