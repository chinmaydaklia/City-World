import type { Reservation } from './space';

/** A footprint seen from above: points in order round the edge. */
export type Plan2 = readonly (readonly [number, number])[];
export const planArea = (p: Plan2): number => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
export const planMiddle = (p: Plan2): [number, number] => {
  let A = 0, x = 0, z = 0;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]!, k = a[0] * b[1] - b[0] * a[1]; A += k; x += (a[0] + b[0]) * k; z += (a[1] + b[1]) * k; });
  return [x / (3 * A), z / (3 * A)];
};
/** Distance from a point to the nearest edge; negative outside. The outline must be convex. */
export function inside(p: Plan2, x: number, z: number): number {
  let d = Infinity;
  const sign = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; d = Math.min(d, (sign * ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]))) / l); });
  return d;
}
/** Nearest point of an outline to a point outside it. */
function nearest(p: Plan2, x: number, z: number): number {
  let d = Infinity;
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]!, ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(a[0] + ux * t - x, a[1] + uz * t - z)); });
  return inside(p, x, z) >= 0 ? 0 : d;
}
function cut(p: Plan2, nx: number, nz: number, d: number): [number, number][] {
  const out: [number, number][] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!, da = a[0] * nx + a[1] * nz - d, db = b[0] * nx + b[1] * nz - d;
    if (da >= 0) out.push([a[0], a[1]]);
    if (da * db < 0) { const f = da / (da - db); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  });
  return out;
}

/**
 * Cuts a plot down until nothing touches it, one straight edge at a time, and trims sharp tips.
 * `c` is a point that must stay inside. Returns null when too little is left to build on.
 */
export function fitLot(plot: Plan2, c: readonly [number, number], things: readonly { e: Reservation; gap: number }[], least: number): [number, number][] | null {
  let p: [number, number][] = plot.map(([x, z]) => [x, z]);
  const list = things.map(({ e, gap }) => ({ x: e.x, z: e.z, r: e.r + gap, d: Math.hypot(e.x - c[0], e.z - c[1]) })).sort((a, b) => a.d - a.r - (b.d - b.r));
  for (const o of list) {
    if (o.d - o.r < 3.5) return null;
    if (nearest(p, o.x, o.z) > o.r - 0.35) continue;
    const nx = (c[0] - o.x) / o.d, nz = (c[1] - o.z) / o.d;
    p = cut(p, nx, nz, o.x * nx + o.z * nz + o.r);
    if (p.length < 3) return null;
  }
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < p.length; i++) {
    const a = p[(i + p.length - 1) % p.length]!, b = p[i]!, d = p[(i + 1) % p.length]!, l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1, u = [(a[0] - b[0]) / l1, (a[1] - b[1]) / l1] as const, v = [(d[0] - b[0]) / l2, (d[1] - b[1]) / l2] as const;
    if (u[0] * v[0] + u[1] * v[1] < 0.5) continue;
    const mx = u[0] + v[0], mz = u[1] + v[1], l = Math.hypot(mx, mz) || 1;
    p = cut(p, mx / l, mz / l, (b[0] * mx + b[1] * mz) / l + 4);
    if (p.length < 3) return null;
    break;
  }
  // Points that nearly coincide become one.
  p = p.filter((a, i) => { const b = p[(i + 1) % p.length]!; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.2; });
  if (p.length < 3 || p.length > 10 || planArea(p) < least) return null;
  const m = planMiddle(p);
  return inside(p, m[0], m[1]) >= 3.6 ? p : null;
}

/** Circles that fill a convex outline without leaving it. */
export function fill(p: Plan2): { x: number; z: number; r: number }[] {
  const [mx, mz] = planMiddle(p), out = [{ x: mx, z: mz, r: Math.max(0.5, inside(p, mx, mz)) }];
  for (const [vx, vz] of p) for (const t of [0.4, 0.66, 0.84]) { const x = mx + (vx - mx) * t, z = mz + (vz - mz) * t, r = inside(p, x, z); if (r > 0.3) out.push({ x, z, r }); }
  return out;
}
