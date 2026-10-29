import { isVerificationCurrent } from "@/lib/vetting";
import type { Application, ApplicationStatus, MemberRecord } from "@/types";
import { allMembers, readApplications } from "./store";

export interface QueueRow {
  app: Application;
  /** Stored status, or "reverify_due" when an approved member's verification is older than 12 months. */
  status: ApplicationStatus;
  member: Pick<MemberRecord, "id" | "name" | "verifiedAt" | "closed"> | null;
  name: string;
}

function applicantName(app: Application) {
  const p = app.payload as Record<string, unknown>;
  return String(p.companyName ?? p.organisation ?? p.name ?? app.id);
}

export async function reviewQueue(): Promise<QueueRow[]> {
  const [apps, members] = await Promise.all([readApplications(), allMembers()]);
  return apps
    .map((app) => {
      const m = app.memberId ? members.find((x) => x.id === app.memberId) : undefined;
      const member = m ? { id: m.id, name: m.name, verifiedAt: m.verifiedAt, closed: m.closed } : null;
      const due = app.status === "approved" && member && !member.closed && !isVerificationCurrent(member.verifiedAt);
      return { app, member, status: due ? "reverify_due" : app.status, name: applicantName(app) } as QueueRow;
    })
    .sort((a, b) => b.app.submittedAt.localeCompare(a.app.submittedAt));
}
