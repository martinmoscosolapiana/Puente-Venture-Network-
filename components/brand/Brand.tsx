import type { Brand, LogoShape, Sector } from "@/types";

/*
 * Generated identities for fictional startups: an original SVG mark (monogram plus a geometric
 * shape) and a cover in each company's own colours. Never a real logo.
 */

/** One colour per sector, readable on light and dark backgrounds. */
export const SECTOR_COLOR: Record<Sector, string> = {
  fintech: "#0b6e8e",
  agritech: "#2f7d3b",
  health: "#c23e22",
  climate: "#2e8573",
  industrial_ai: "#5b4fb3",
  edtech: "#b07f00",
  logistics: "#c2571a",
  saas: "#475569",
  ecommerce: "#a8437f",
};

const SECTOR_PATH: Record<Sector, string> = {
  fintech: "M3 7h14v8H3zM3 10h14M6 13h3",
  agritech: "M10 17V9M10 9c0-3 2-5 5-5 0 3-2 5-5 5zM10 12c0-2-1.5-4-4.5-4 0 2.5 1.5 4 4.5 4z",
  health: "M10 16s-6-3.6-6-8a3.2 3.2 0 0 1 6-1.6A3.2 3.2 0 0 1 16 8c0 4.4-6 8-6 8z",
  climate: "M10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.4 1.4M13.6 13.6 15 15M5 15l1.4-1.4M13.6 6.4 15 5M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  industrial_ai: "M7 7h6v6H7zM9 3v4M11 3v4M9 13v4M11 13v4M3 9h4M3 11h4M13 9h4M13 11h4",
  edtech: "M2 8l8-4 8 4-8 4zM5 9.5V13c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5V9.5",
  logistics: "M2 6h9v8H2zM11 9h4l3 3v2h-7M5.5 16a1.5 1.5 0 1 0 0-.01M14.5 16a1.5 1.5 0 1 0 0-.01",
  saas: "M5 14h10a3 3 0 0 0 .5-6A4.5 4.5 0 0 0 7 7.2 3.4 3.4 0 0 0 5 14z",
  ecommerce: "M3 4h2l2 9h9l2-6H6M8 16.5a1 1 0 1 0 0-.01M15 16.5a1 1 0 1 0 0-.01",
};

export function SectorIcon({ sector, className = "h-4 w-4" }: { sector: Sector; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={SECTOR_PATH[sector]} />
    </svg>
  );
}

/** The geometric part of a mark, kept in the top-right corner of a 64×64 box so the initials stay clear. */
function Shape({ shape, color }: { shape: LogoShape; color: string }) {
  switch (shape) {
    case "circle":
      return <circle cx="44" cy="20" r="14" fill={color} />;
    case "wave":
      return <path d="M30 14c5-5 11-5 16 0s11 5 16 0v10c-5 5-11 5-16 0s-11-5-16 0z" fill={color} />;
    case "triangle":
      return <path d="M46 2 62 32H30z" fill={color} />;
    case "grid":
      return (
        <g fill={color}>
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => ((r + c) % 2 === 0 ? <rect key={`${r}${c}`} x={34 + c * 10} y={4 + r * 10} width="9" height="9" rx="1.5" /> : null)))}
        </g>
      );
    case "steps":
      return <path d="M30 34v-8h10v-8h10v-8h12v24z" fill={color} />;
    case "ring":
      return <circle cx="46" cy="18" r="12" fill="none" stroke={color} strokeWidth="6" />;
    case "diamond":
      return <path d="M48 2 62 18 48 34 34 18z" fill={color} />;
    case "arch":
      return <path d="M30 34V22a16 16 0 0 1 32 0v12z" fill={color} />;
    case "hex":
      return <path d="M46 2l14 8v16l-14 8-14-8V10z" fill={color} />;
    case "bars":
      return (
        <g fill={color}>
          <rect x="36" y="20" width="7" height="14" rx="2" />
          <rect x="46" y="12" width="7" height="22" rx="2" />
          <rect x="56" y="4" width="7" height="30" rx="2" />
        </g>
      );
    case "sun":
      return (
        <g fill={color}>
          <circle cx="46" cy="18" r="9" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <circle key={i} cx={46 + Math.cos(a) * 15} cy={18 + Math.sin(a) * 15} r="2.6" />;
          })}
        </g>
      );
    case "crescent":
      return <path d="M50 4a16 16 0 1 0 12 26A13 13 0 1 1 50 4z" fill={color} />;
  }
}

const monogram = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-ZÁÉÍÓÚÑ]/i.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/** Original generated mark: rounded square in the primary colour, a shape, and the initials. */
export function StartupLogo({ name, brand, size = 48, className = "" }: { name: string; brand: Brand; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`shrink-0 rounded-[22%] ${className}`} role="img" aria-label={`${name} (generated sample logo)`}>
      <rect width="64" height="64" rx="14" fill={brand.primary} />
      <g opacity="0.95">
        <Shape shape={brand.shape} color={brand.secondary} />
      </g>
      <text x="8" y="56" fill="#ffffff" fontSize="24" fontWeight="700" style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}>
        {monogram(name)}
      </text>
    </svg>
  );
}

/** Cover banner: a gradient in the brand colours with the shape repeated as a quiet pattern. */
export function BrandCover({ brand, className = "", id }: { brand: Brand; className?: string; id: string }) {
  const pid = `pat-${id}`;
  return (
    <svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`g-${pid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={brand.primary} />
          <stop offset="1" stopColor={brand.secondary} />
        </linearGradient>
        <pattern id={pid} width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(-12) scale(0.9)">
          <g opacity="0.16">
            <Shape shape={brand.shape} color="#ffffff" />
          </g>
        </pattern>
      </defs>
      <rect width="400" height="140" fill={`url(#g-${pid})`} />
      <rect width="400" height="140" fill={`url(#${pid})`} />
    </svg>
  );
}

/** Neutral text badge used instead of a logo for the a16z demo profile. */
export function TextBadge({ text, size = 48 }: { text: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[22%] border-2 border-dashed border-line bg-surface font-mono text-xs font-semibold text-muted"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {text}
    </span>
  );
}
