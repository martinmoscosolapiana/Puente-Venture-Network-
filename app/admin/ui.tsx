/* Small server-rendered form controls for the admin. Plain HTML forms posting to server actions. */

export const inputCls = "w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink focus:border-verde focus:outline-none focus:ring-2 focus:ring-verde/30";
export const btn = "inline-flex items-center gap-1.5 rounded-full bg-verde px-4 py-2 text-sm font-semibold text-on-verde hover:bg-verde-hover";
export const btnGhost = "inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:bg-niebla";

export function Field({ label, name, value, type = "text", hint, placeholder }: { label: string; name: string; value?: string | number | null; type?: string; hint?: string; placeholder?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      <input name={name} type={type} defaultValue={value ?? ""} placeholder={placeholder} className={inputCls} step={type === "number" ? "any" : undefined} />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Area({ label, name, value, rows = 3 }: { label: string; name: string; value?: string | null; rows?: number }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      <textarea name={name} rows={rows} defaultValue={value ?? ""} className={inputCls} />
    </label>
  );
}

export function Select({ label, name, value, options, empty = "— Sin dato —" }: { label: string; name: string; value?: string | null; options: { value: string; label: string }[]; empty?: string | null }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      <select name={name} defaultValue={value ?? ""} className={inputCls}>
        {empty !== null && <option value="">{empty}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Yes / No / Unknown. Unknown is stored as null, so it never shows as "No". */
export function TriState({ label, name, value }: { label: string; name: string; value: boolean | null | undefined }) {
  return <Select label={label} name={name} value={value === true ? "yes" : value === false ? "no" : ""} options={[{ value: "yes", label: "Sí" }, { value: "no", label: "No" }]} />;
}

export function Check({ label, name, checked }: { label: string; name: string; checked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink">
      <input type="checkbox" name={name} defaultChecked={checked} className="h-4 w-4 accent-[var(--verde)]" />
      {label}
    </label>
  );
}

export function Saved({ show }: { show: boolean }) {
  return show ? <p role="status" className="rounded-lg bg-menta px-3 py-2 text-sm text-bosque">Guardado.</p> : null;
}

export function Pill({ children, tone = "muted" }: { children: React.ReactNode; tone?: "ok" | "warn" | "muted" }) {
  const cls = tone === "ok" ? "bg-menta text-bosque" : tone === "warn" ? "bg-sol/30 text-ink" : "bg-niebla text-muted";
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

export const fmtTs = (d: string | Date) => new Date(d).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
