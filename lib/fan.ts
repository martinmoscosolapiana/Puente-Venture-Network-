/** Pins in the same city spread out in a small ring (pixel offsets) so none hides another. */
export function fanOffsets<T>(items: T[], key: (x: T) => string, radius = 15): Map<T, [number, number]> {
  const groups = new Map<string, T[]>();
  for (const x of items) groups.set(key(x), [...(groups.get(key(x)) ?? []), x]);
  const out = new Map<T, [number, number]>();
  groups.forEach((g) =>
    g.forEach((x, i) => {
      if (g.length === 1) return out.set(x, [0, 0]);
      const a = (i / g.length) * Math.PI * 2 - Math.PI / 2;
      const r = radius + g.length * 2;
      out.set(x, [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)]);
    }),
  );
  return out;
}
