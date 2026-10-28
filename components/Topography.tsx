/**
 * Contour lines for three ridges running south-west to north-east, a nod to the
 * Cordillera Occidental, Central and Oriental. Generated once, deterministically.
 */

type Ridge = { cx: number; cy: number; len: number; wid: number; angle: number; seed: number; levels: number };

const RIDGES: Ridge[] = [
  { cx: 260, cy: 470, len: 420, wid: 70, angle: -62, seed: 1.3, levels: 7 },
  { cx: 560, cy: 420, len: 520, wid: 90, angle: -66, seed: 2.7, levels: 9 },
  { cx: 900, cy: 380, len: 560, wid: 110, angle: -58, seed: 4.1, levels: 10 },
];

function contour(r: Ridge, level: number) {
  const steps = 96;
  const rad = (r.angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const scale = 1 - level / (r.levels + 1.5);
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.12 * Math.sin(3 * t + r.seed + level * 0.4) +
      0.07 * Math.sin(5 * t + r.seed * 2.1) +
      0.05 * Math.cos(7 * t + level * 0.9);
    const a = r.len * scale * Math.cos(t) * wobble;
    const b = r.wid * scale * Math.sin(t) * wobble * (1 + 0.25 * Math.cos(t * 2 + r.seed));
    const x = r.cx + a * cos - b * sin;
    const y = r.cy + a * sin + b * cos;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const PATHS = RIDGES.flatMap((r) => Array.from({ length: r.levels }, (_, i) => contour(r, i)));

export function Topography({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    >
      <g fill="none" stroke="var(--contour)" strokeWidth="1" opacity="0.13">
        {PATHS.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
