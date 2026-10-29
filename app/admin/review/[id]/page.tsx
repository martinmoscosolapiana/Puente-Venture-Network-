import { notFound, redirect } from "next/navigation";
import { ReviewForm } from "@/components/admin/ReviewForm";
import { reviewQueue } from "@/lib/server/admin";
import { isAdmin } from "@/lib/server/session";

export const metadata = { title: "Review · Puente", robots: { index: false } };

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const row = (await reviewQueue()).find((r) => r.app.id === id);
  if (!row) notFound();
  return <ReviewForm row={row} />;
}
