import { Suspense } from "react";
import { Onboarding } from "@/components/radar/Onboarding";

export const metadata = { title: "Tell us what you want" };

export default function OnboardingPage() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
