import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/*
 * Signed cookies for the demo member session and the admin session.
 * This is a demo login, not real authentication: anyone can start the demo session.
 * The admin session needs PUENTE_ADMIN_PASSWORD (and, outside local dev, PUENTE_SESSION_SECRET).
 */

export const MEMBER_COOKIE = "puente_member";
export const ADMIN_COOKIE = "puente_admin";
const DEV_SECRET = "puente-local-dev-secret-not-for-production";

function secret() {
  const s = process.env.PUENTE_SESSION_SECRET;
  if (s && s.length >= 16) return s;
  return process.env.NODE_ENV === "production" ? null : DEV_SECRET;
}

export function sign(value: string) {
  const key = secret() ?? DEV_SECRET;
  const mac = createHmac("sha256", key).update(value).digest("base64url");
  return `${value}.${mac}`;
}

export function verify(token: string | undefined, { strict = false } = {}): string | null {
  if (!token) return null;
  const key = secret();
  if (!key && strict) return null;
  const i = token.lastIndexOf(".");
  if (i < 1) return null;
  const value = token.slice(0, i);
  const expected = Buffer.from(sign(value).slice(i + 1));
  const given = Buffer.from(token.slice(i + 1));
  return expected.length === given.length && timingSafeEqual(expected, given) ? value : null;
}

/** The logged-in member's id, or null. Only the demo account exists for now. */
export async function currentMember() {
  const jar = await cookies();
  return verify(jar.get(MEMBER_COOKIE)?.value);
}

export function adminConfigured() {
  return !!process.env.PUENTE_ADMIN_PASSWORD && !!secret();
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  return verify(jar.get(ADMIN_COOKIE)?.value, { strict: true }) === "admin";
}

export function passwordMatches(given: string) {
  const expected = process.env.PUENTE_ADMIN_PASSWORD ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return expected.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
