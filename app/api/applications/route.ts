import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { POLICY_VERSION } from "@/lib/config";
import { validate, type FormValues } from "@/lib/forms";
import { readApplications, saveUpload, writeApplications } from "@/lib/server/store";
import { emptyVetting, isCompanyEmail } from "@/lib/vetting";
import type { Application, MemberType } from "@/types";

const TYPES: MemberType[] = ["startup", "investor", "incubator"];
const MAX_UPLOAD = 5 * 1024 * 1024;
const UPLOAD_TYPES = ["application/pdf", "image/png", "image/jpeg"];

/**
 * Receives an application. It is stored in private/ (gitignored) when the filesystem is writable;
 * on read-only hosts the response says stored: false and nothing is kept.
 */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const type = String(form.get("type")) as MemberType;
  if (!TYPES.includes(type)) return NextResponse.json({ error: "bad_type" }, { status: 400 });

  let values: FormValues;
  try {
    values = JSON.parse(String(form.get("payload") ?? "{}"));
  } catch {
    return NextResponse.json({ error: "bad_payload" }, { status: 400 });
  }

  const errors = validate(type, values);
  if (Object.keys(errors).length) return NextResponse.json({ error: "invalid", errors }, { status: 422 });

  const file = form.get("legalUpload");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_UPLOAD || !UPLOAD_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "invalid", errors: { legalUpload: "upload" } }, { status: 422 });
    }
  }

  const id = `app-${randomUUID().slice(0, 8)}`;
  const vetting = emptyVetting(type);
  // Checks the server can make on its own; everything else is for the reviewer.
  vetting.mustPass.consent = true;
  if (type === "startup") {
    vetting.mustPass.companyEmail = isCompanyEmail(String(values.email ?? ""));
    if (values.regulated === "no") vetting.mustPass.licensed = null;
  }

  const app: Application = {
    id,
    type,
    status: "new",
    submittedAt: new Date().toISOString().slice(0, 10),
    memberId: null,
    payload: { ...values, consent: { policyVersion: POLICY_VERSION, consentedAt: new Date().toISOString() } },
    upload: null,
    vetting,
  };

  if (file instanceof File && file.size > 0) app.upload = await saveUpload(id, file);

  const apps = await readApplications();
  const stored = await writeApplications([app, ...apps]);
  return NextResponse.json({ ok: true, stored, id: stored ? id : null });
}
