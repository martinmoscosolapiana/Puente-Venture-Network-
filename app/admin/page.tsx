import { redirect } from "next/navigation";
import { AdminQueue } from "@/components/admin/AdminQueue";
import { reviewQueue } from "@/lib/server/admin";
import { isAdmin } from "@/lib/server/session";

export const metadata = { title: "Admin · Puente", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const rows = await reviewQueue();
  return <AdminQueue rows={rows} />;
}
