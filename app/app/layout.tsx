import { AppShell } from "@/components/platform/AppShell";

export const metadata = { title: "App · Puente" };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
