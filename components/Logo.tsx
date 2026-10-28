/** A single arch over a river line: the bridge. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="M3 21c4-9 9-13 13-13s9 4 13 13" />
      <path d="M3 21h26" />
      <path d="M10 21v-5M16 21v-8M22 21v-5" strokeWidth="1.8" />
      <path d="M5 26c3-1.5 5-1.5 8 0s5 1.5 8 0 5-1.5 6 0" strokeWidth="1.6" opacity=".6" />
    </svg>
  );
}
