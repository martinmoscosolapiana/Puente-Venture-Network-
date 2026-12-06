"use client";

import { useEffect } from "react";
import { track } from "@/lib/puente/track";

/** Records one analytics event when the page opens. */
export function TrackView({ name, props }: { name: string; props: Record<string, string> }) {
  const key = JSON.stringify(props);
  useEffect(() => {
    track(name, JSON.parse(key));
  }, [name, key]);
  return null;
}
