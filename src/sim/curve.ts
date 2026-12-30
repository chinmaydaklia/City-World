/** Plan-view cubic Bezier maths. x east, z south, metres. */
export interface P2 { x: number; z: number }
export interface P3 extends P2 { y: number }
export type Cubic = readonly [P2, P2, P2, P2];

export const dist = (a: P2, b: P2) => Math.hypot(a.x - b.x, a.z - b.z);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mix = (a: P2, b: P2, t: number): P2 => ({ x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t) });

export function evalC(c: Cubic, t: number): P2 {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t;
  return {
    x: a * c[0].x + b * c[1].x + d * c[2].x + e * c[3].x,
    z: a * c[0].z + b * c[1].z + d * c[2].z + e * c[3].z,
  };
}

export function derivC(c: Cubic, t: number): P2 {
  const u = 1 - t, a = 3 * u * u, b = 6 * u * t, d = 3 * t * t;
  return {
    x: a * (c[1].x - c[0].x) + b * (c[2].x - c[1].x) + d * (c[3].x - c[2].x),
    z: a * (c[1].z - c[0].z) + b * (c[2].z - c[1].z) + d * (c[3].z - c[2].z),
  };
}

/** Unit direction; falls back to the chord where the derivative vanishes. */
export function tangentC(c: Cubic, t: number): P2 {
  let d = derivC(c, t);
  let l = Math.hypot(d.x, d.z);
  if (l < 1e-6) {
    d = { x: c[3].x - c[0].x, z: c[3].z - c[0].z };
    l = Math.hypot(d.x, d.z) || 1;
  }
  return { x: d.x / l, z: d.z / l };
}

function splitAt(c: Cubic, t: number): [Cubic, Cubic] {
  const ab = mix(c[0], c[1], t), bc = mix(c[1], c[2], t), cd = mix(c[2], c[3], t);
  const abc = mix(ab, bc, t), bcd = mix(bc, cd, t), m = mix(abc, bcd, t);
  return [[c[0], ab, abc, m], [m, bcd, cd, c[3]]];
}

/** The part of the curve between parameters t0 and t1. */
export function subCurve(c: Cubic, t0: number, t1: number): Cubic {
  if (t0 <= 0 && t1 >= 1) return c;
  const right = t0 > 0 ? splitAt(c, t0)[1] : c;
  if (t1 >= 1) return right;
  return splitAt(right, t0 > 0 ? (t1 - t0) / (1 - t0) : t1)[0];
}

/** Moves the ends of a curve exactly onto a and b, carrying the handles along. */
export function pinEnds(c: Cubic, a: P2, b: P2): Cubic {
  const da = { x: a.x - c[0].x, z: a.z - c[0].z }, db = { x: b.x - c[3].x, z: b.z - c[3].z };
  return [
    { x: a.x, z: a.z },
    { x: c[1].x + da.x, z: c[1].z + da.z },
    { x: c[2].x + db.x, z: c[2].z + db.z },
    { x: b.x, z: b.z },
  ];
}

/** Arc-length table, so distance along the curve maps to true position. */
export class Arc {
  readonly length: number;
  private readonly table: Float64Array;
  constructor(readonly c: Cubic, private readonly n = 64) {
    this.table = new Float64Array(n + 1);
    let prev = c[0], sum = 0;
    for (let i = 1; i <= n; i++) {
      const p = evalC(c, i / n);
      sum += dist(prev, p);
      this.table[i] = sum;
      prev = p;
    }
    this.length = sum;
  }
  tAt(s: number): number {
    const T = this.table;
    if (s <= 0) return 0;
    if (s >= this.length) return 1;
    let lo = 0, hi = this.n;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (T[m]! <= s) lo = m; else hi = m;
    }
    return (lo + (s - T[lo]!) / (T[hi]! - T[lo]! || 1)) / this.n;
  }
}

export function minRadius(c: Cubic): number {
  let r = Infinity;
  for (let i = 0; i <= 40; i++) {
    const t = clamp(i / 40, 0.002, 0.998), d = derivC(c, t), u = 1 - t;
    const ax = 6 * u * (c[2].x - 2 * c[1].x + c[0].x) + 6 * t * (c[3].x - 2 * c[2].x + c[1].x);
    const az = 6 * u * (c[2].z - 2 * c[1].z + c[0].z) + 6 * t * (c[3].z - 2 * c[2].z + c[1].z);
    const k = Math.abs(d.x * az - d.z * ax), v = Math.hypot(d.x, d.z);
    if (k > 1e-9) r = Math.min(r, (v * v * v) / k);
  }
  return r;
}

export const straight = (a: P2, b: P2): Cubic => [{ x: a.x, z: a.z }, mix(a, b, 1 / 3), mix(a, b, 2 / 3), { x: b.x, z: b.z }];

/** Curve from a to b whose midpoint is m. */
export function bend(a: P2, b: P2, m: P2): Cubic {
  const q = { x: 2 * m.x - (a.x + b.x) / 2, z: 2 * m.z - (a.z + b.z) / 2 };
  return [{ x: a.x, z: a.z }, mix(a, q, 2 / 3), mix(b, q, 2 / 3), { x: b.x, z: b.z }];
}

/** Circular arc leaving a along unit direction dir and ending at b; null if it would turn back on itself. */
export function tangentArc(a: P2, dir: P2, b: P2): Cubic | null {
  const L = dist(a, b);
  if (L < 1e-6) return null;
  const cx = (b.x - a.x) / L, cz = (b.z - a.z) / L;
  const phi = Math.atan2(dir.x * cz - dir.z * cx, dir.x * cx + dir.z * cz);
  if (Math.abs(phi) > 1.75) return null;
  if (Math.abs(phi) < 0.01) return straight(a, b);
  const R = L / (2 * Math.sin(Math.abs(phi)));
  const k = (4 / 3) * Math.tan(Math.abs(phi) / 2) * R;
  const co = Math.cos(2 * phi), si = Math.sin(2 * phi);
  const e = { x: dir.x * co - dir.z * si, z: dir.x * si + dir.z * co };
  return [{ x: a.x, z: a.z }, { x: a.x + dir.x * k, z: a.z + dir.z * k }, { x: b.x - e.x * k, z: b.z - e.z * k }, { x: b.x, z: b.z }];
}

// ---- Freehand fitting (Schneider's method) ----

export function fitFreehand(raw: P2[], tolerance: number): Cubic[] {
  const pts: P2[] = [];
  for (const p of raw) if (!pts.length || dist(pts[pts.length - 1]!, p) > tolerance * 0.5) pts.push(p);
  const last = raw[raw.length - 1];
  if (!last || pts.length === 0) return [];
  if (pts[pts.length - 1] !== last) {
    if (pts.length > 1) pts[pts.length - 1] = last; else pts.push(last);
  }
  if (pts.length < 2) return [];
  let sm = pts;
  for (let k = 0; k < 3; k++) {
    sm = sm.map((p, i) => (i === 0 || i === sm.length - 1 ? p : {
      x: (sm[i - 1]!.x + 2 * p.x + sm[i + 1]!.x) / 4, z: (sm[i - 1]!.z + 2 * p.z + sm[i + 1]!.z) / 4,
    }));
  }
  const out: Cubic[] = [];
  const n = sm.length - 1;
  fitRange(sm, 0, n, dirOf(sm, 0, Math.min(2, n)), dirOf(sm, n, Math.max(0, n - 2)), tolerance, out);
  return out;
}

function dirOf(p: P2[], i: number, j: number): P2 {
  const dx = p[j]!.x - p[i]!.x, dz = p[j]!.z - p[i]!.z, l = Math.hypot(dx, dz) || 1;
  return { x: dx / l, z: dz / l };
}

function fitRange(p: P2[], i0: number, i1: number, t0: P2, t1: P2, tol: number, out: Cubic[]): void {
  const a = p[i0]!, b = p[i1]!;
  const simple = (): Cubic => {
    const d = dist(a, b) / 3;
    return [a, { x: a.x + t0.x * d, z: a.z + t0.z * d }, { x: b.x + t1.x * d, z: b.z + t1.z * d }, b];
  };
  if (i1 - i0 < 2) { out.push(simple()); return; }
  const u = [0];
  for (let i = i0 + 1; i <= i1; i++) u.push(u[u.length - 1]! + dist(p[i]!, p[i - 1]!));
  const total = u[u.length - 1]!;
  for (let i = 0; i < u.length; i++) u[i]! /= total;
  let worst = i0 + ((i1 - i0) >> 1);
  for (let iter = 0; iter < 5; iter++) {
    const c = solve(p, i0, i1, u, t0, t1) ?? simple();
    let err = 0;
    for (let i = 1; i < u.length - 1; i++) {
      const d = dist(evalC(c, u[i]!), p[i0 + i]!);
      if (d > err) { err = d; worst = i0 + i; }
    }
    if (err <= tol) { out.push(c); return; }
    if (err > tol * 5) break;
    for (let i = 1; i < u.length - 1; i++) {
      const q = evalC(c, u[i]!), d = derivC(c, u[i]!), t = p[i0 + i]!;
      const den = d.x * d.x + d.z * d.z;
      if (den > 1e-9) u[i] = clamp(u[i]! - ((q.x - t.x) * d.x + (q.z - t.z) * d.z) / den, 0, 1);
    }
  }
  const m = clamp(worst, i0 + 1, i1 - 1);
  const c = dirOf(p, Math.min(i1, m + 1), Math.max(i0, m - 1));
  fitRange(p, i0, m, t0, c, tol, out);
  fitRange(p, m, i1, { x: -c.x, z: -c.z }, t1, tol, out);
}

function solve(p: P2[], i0: number, i1: number, u: number[], t0: P2, t1: P2): Cubic | null {
  const a = p[i0]!, b = p[i1]!;
  let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
  for (let i = 0; i < u.length; i++) {
    const t = u[i]!, v = 1 - t, b1 = 3 * v * v * t, b2 = 3 * v * t * t, b0 = v * v * v, b3 = t * t * t;
    const ax = t0.x * b1, az = t0.z * b1, bx = t1.x * b2, bz = t1.z * b2;
    c00 += ax * ax + az * az; c01 += ax * bx + az * bz; c11 += bx * bx + bz * bz;
    const rx = p[i0 + i]!.x - (a.x * (b0 + b1) + b.x * (b2 + b3)), rz = p[i0 + i]!.z - (a.z * (b0 + b1) + b.z * (b2 + b3));
    x0 += ax * rx + az * rz; x1 += bx * rx + bz * rz;
  }
  const det = c00 * c11 - c01 * c01;
  if (Math.abs(det) < 1e-9) return null;
  const l0 = (x0 * c11 - x1 * c01) / det, l1 = (c00 * x1 - c01 * x0) / det, L = dist(a, b);
  if (l0 < L * 0.05 || l1 < L * 0.05 || l0 > L * 3 || l1 > L * 3) return null;
  return [a, { x: a.x + t0.x * l0, z: a.z + t0.z * l0 }, { x: b.x + t1.x * l1, z: b.z + t1.z * l1 }, b];
}
