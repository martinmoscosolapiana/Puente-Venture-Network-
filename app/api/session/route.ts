import { NextResponse } from "next/server";
import { DEMO_FOUNDER_STARTUP_ID } from "@/lib/demo-ids";
import { MEMBER_COOKIE, sign } from "@/lib/server/session";

const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

/** Start the demo member session. Anyone can do this: it is a demo, not a login. */
export async function POST() {
  const res = NextResponse.json({ ok: true, member: DEMO_FOUNDER_STARTUP_ID });
  res.cookies.set(MEMBER_COOKIE, sign(DEMO_FOUNDER_STARTUP_ID), cookieOptions);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(MEMBER_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
}
