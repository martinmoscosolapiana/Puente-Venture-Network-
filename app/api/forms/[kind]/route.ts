import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { getCatalog } from "@/lib/puente/catalog";
import { track } from "@/lib/puente/events";
import { POLICY_VERSION } from "@/lib/config";

/**
 * Public form submissions: embajador opt-in, questions to a startup, and the two Fellows forms.
 * Everything lands in moderation (status 'pending' / 'new'); nothing is published automatically.
 */
type Body = Record<string, unknown>;

const str = (b: Body, k: string, max = 200) => String(b[k] ?? "").trim().slice(0, max);
const email = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const bad = (msg: string) => NextResponse.json({ ok: false, error: msg }, { status: 400 });

const FELLOW_FIELDS: Record<string, string[]> = {
  "fellow-startup": ["company", "name", "role", "email", "phone", "city", "roles_needed", "notes"],
  fellow: ["name", "email", "phone", "city", "education", "current_work", "interest", "why"],
};

export async function POST(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  let b: Body;
  try {
    b = await req.json();
  } catch {
    return bad("json");
  }
  if (b._honey) return NextResponse.json({ ok: true }); // bots fill the hidden field; pretend success
  if (b.consent !== true) return bad("consent");

  if (kind === "embajador" || kind === "pregunta") {
    const { startups } = await getCatalog("internal");
    const startup = str(b, "startup_id", 80);
    if (!startups.some((s) => s.id === startup)) return bad("startup");
    const mail = str(b, "email");
    if (!email(mail)) return bad("email");

    if (kind === "embajador") {
      const name = str(b, "name", 120);
      if (!name) return bad("name");
      const linkedin = str(b, "linkedin", 300);
      if (linkedin && !/^https?:\/\//.test(linkedin)) return bad("linkedin");
      const code = `${name.split(/\s+/)[0].normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 10).toUpperCase() || "PUENTE"}-${randomBytes(3).toString("hex").toUpperCase()}`;
      await sql(`insert into ambassadors (startup_id, name, role, linkedin, email, ref_code, consent_at, consent_version) values ($1,$2,$3,$4,$5,$6, now(), $7)`, [startup, name, str(b, "role", 120) || null, linkedin || null, mail, code, POLICY_VERSION]);
    } else {
      const question = str(b, "question", 1000);
      if (question.length < 10) return bad("question");
      await sql(`insert into questions (startup_id, name, email, question, consent_at, consent_version) values ($1,$2,$3,$4, now(), $5)`, [startup, str(b, "name", 120) || null, mail, question, POLICY_VERSION]);
    }
    return NextResponse.json({ ok: true });
  }

  if (kind in FELLOW_FIELDS) {
    const data: Record<string, string> = {};
    for (const k of FELLOW_FIELDS[kind]) data[k] = str(b, k, k === "why" || k === "notes" || k === "roles_needed" ? 1500 : 200);
    if (!data.name || !email(data.email)) return bad("required");
    await sql(`insert into fellows_applications (kind, data, consent_at, consent_version) values ($1, $2, now(), $3)`, [kind === "fellow" ? "fellow" : "startup", JSON.stringify(data), POLICY_VERSION]);
    await track("fellows_form_submit", { kind });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false }, { status: 404 });
}
