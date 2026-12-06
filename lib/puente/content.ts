import "server-only";
import { cache } from "react";
import { sqlSafe } from "@/lib/db";
import { getCatalog } from "./catalog";
import type { Category } from "./model";

export type Story = { id: number; startup_id: string; startup_title: string; first_name: string; role: string; category: Category | null; background: string | null; quote: string | null; video_url: string | null; published_at: string };

/** Published stories from startups that are public (verified by Puente). */
export const getStories = cache(async (startupId?: string): Promise<Story[]> => {
  const [{ startups }, rows] = await Promise.all([
    getCatalog("public"),
    sqlSafe<Omit<Story, "startup_title">>(
      `select id, startup_id, first_name, role, category, background, quote, video_url, published_at::text
       from stories where published_at is not null and published_at <= current_date order by published_at desc`,
    ),
  ]);
  const names = new Map(startups.map((s) => [s.id, s.title]));
  return rows.filter((r) => names.has(r.startup_id) && (!startupId || r.startup_id === startupId)).map((r) => ({ ...r, startup_title: names.get(r.startup_id)! }));
});

/** How many approved embajadores work at a startup. */
export async function getAmbassadorCount(startupId: string) {
  const rows = await sqlSafe<{ n: number }>("select count(*)::int n from ambassadors where startup_id = $1 and status = 'approved'", [startupId]);
  return rows[0]?.n ?? 0;
}

export type PublicQuestion = { id: number; question: string; answer: string | null; created_at: string };
/** Approved questions, without the asker's name or email. */
export async function getQuestions(startupId: string) {
  return sqlSafe<PublicQuestion>("select id, question, answer, created_at::text from questions where startup_id = $1 and status = 'approved' order by created_at desc limit 20", [startupId]);
}
