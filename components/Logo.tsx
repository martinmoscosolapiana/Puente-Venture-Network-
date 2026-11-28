/** Puente bridge mark. `color` sets the stroke/fill (defaults to currentColor). */
export function Logo({ color = "currentColor", className, title }: { color?: string; className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M8 32 Q32 2 56 32" />
      <line x1="4" y1="32" x2="60" y2="32" />
      <line x1="20" y1="21" x2="20" y2="32" />
      <line x1="32" y1="17.5" x2="32" y2="32" />
      <line x1="44" y1="21" x2="44" y2="32" />
      <circle cx="4" cy="32" r="2.6" fill={color} stroke="none" />
      <circle cx="60" cy="32" r="2.6" fill={color} stroke="none" />
    </svg>
  );
}

/** Mark + "puente" wordmark + "Venture Network" descriptor. */
export function Wordmark({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const onDark = tone === "dark";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Logo color={onDark ? "#7FD3A0" : "var(--verde)"} className="h-6 w-auto shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.35rem] font-bold tracking-[-0.04em] ${onDark ? "text-white" : "text-ink"}`}>puente</span>
        <span className={`mt-0.5 text-[0.56rem] font-semibold uppercase tracking-[0.22em] ${onDark ? "text-menta" : "text-muted"}`}>Venture Network</span>
      </span>
    </span>
  );
}
