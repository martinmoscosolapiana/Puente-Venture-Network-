import { adminConfigured } from "@/lib/server/session";

export const metadata = { title: "Admin · Puente", robots: { index: false } };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const configured = adminConfigured();

  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="text-3xl font-semibold">Admin</h1>
      <p className="mt-2 text-sm text-muted">Revisión de aplicaciones · Application review</p>
      {configured ? (
        <form method="post" action="/api/admin/login" className="mt-8 space-y-3">
          <label className="block text-sm">
            <span className="font-medium">Contraseña · Password</span>
            <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2" />
          </label>
          {error && <p className="text-sm text-clay">Contraseña incorrecta · Wrong password</p>}
          <button type="submit" className="w-full rounded-full bg-ink py-2.5 font-medium text-paper">Entrar · Log in</button>
        </form>
      ) : (
        <div className="mt-8 rounded-xl border border-dashed border-line p-4 text-sm">
          <p className="font-medium">Admin is not configured.</p>
          <p className="mt-2 text-muted">
            Create <code>.env.local</code> with <code>PUENTE_ADMIN_PASSWORD=…</code> (and <code>PUENTE_SESSION_SECRET=…</code>, at least 16 characters, for production), then restart the server. See the README.
          </p>
        </div>
      )}
    </div>
  );
}
