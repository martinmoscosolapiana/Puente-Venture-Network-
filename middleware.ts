import { NextResponse, type NextRequest } from "next/server";

/**
 * Private areas:
 *   /radar  internal research workspace  (RADAR_PASSWORD)
 *   /admin  verification and moderation  (ADMIN_PASSWORD)
 * Locally (next dev) both are open. Anywhere else they need their password and the browser's login
 * prompt (any username). With no password set, a deployed copy answers 404, so neither can go public by accident.
 */
export function middleware(req: NextRequest) {
  const admin = req.nextUrl.pathname.startsWith("/admin");
  const password = admin ? process.env.ADMIN_PASSWORD : process.env.RADAR_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV !== "production") return NextResponse.next();
    return new NextResponse("Not found", { status: 404 });
  }
  const header = req.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
  }
  return new NextResponse("Private", { status: 401, headers: { "WWW-Authenticate": `Basic realm="Puente ${admin ? "Admin" : "Radar"}"` } });
}

export const config = { matcher: ["/radar", "/radar/:path*", "/admin", "/admin/:path*"] };
