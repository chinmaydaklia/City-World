import { expect } from 'vitest';
import { Game } from '../src/game';
import { sliding, Traffic, type Vehicle } from '../src/sim/traffic';

interface Rect { v: Vehicle; x: number; y: number; z: number; ux: number; uz: number; hl: number; hw: number }
/** Pairs of vehicles whose bodies overlap, as rotated rectangles a hand's width smaller than drawn. */
export function overlaps(t: Traffic): [Vehicle, Vehicle, number][] {
  const cells = new Map<number, Rect[]>(), out: [Vehicle, Vehicle, number][] = [];
  for (const v of t.vehicles) {
    if (v.slideFrom === -4.5 && sliding(v)) continue; // still pulling out of a gateway
    const q = t.pose(v, { x: 0, y: 0, z: 0, ux: 0, uz: 0, climb: 0 });
    const r: Rect = { v, x: q.x, y: q.y, z: q.z, ux: q.ux, uz: q.uz, hl: v.len / 2 - 0.1, hw: v.wid / 2 - 0.1 };
    const cx = Math.floor(r.x / 12), cz = Math.floor(r.z / 12);
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const o of cells.get((cx + i) * 4096 + cz + k) ?? []) {
      if (Math.abs(o.y - r.y) > 3) continue;
      const d = depth(r, o);
      if (d > 0) out.push([v, o.v, d]);
    }
    const key = cx * 4096 + cz, l0 = cells.get(key);
    if (l0) l0.push(r); else cells.set(key, [r]);
  }
  return out;
}
function depth(a: Rect, b: Rect): number {
  let min = Infinity;
  const dx = b.x - a.x, dz = b.z - a.z;
  for (const [nx, nz] of [[a.ux, a.uz], [-a.uz, a.ux], [b.ux, b.uz], [-b.uz, b.ux]] as const) {
    const ra = a.hl * Math.abs(a.ux * nx + a.uz * nz) + a.hw * Math.abs(-a.uz * nx + a.ux * nz), rb = b.hl * Math.abs(b.ux * nx + b.uz * nz) + b.hw * Math.abs(-b.uz * nx + b.ux * nz);
    min = Math.min(min, ra + rb - Math.abs(dx * nx + dz * nz));
    if (min <= 0) return 0;
  }
  return min;
}

export const run = (t: Traffic, seconds: number, check = true) => { for (let i = 0; i < seconds * 10; i++) { t.step(); if (check && i % 5 === 0) expect(overlaps(t).map(([a, b, d]) => `${a.kind}/${b.kind} ${d.toFixed(2)} at ${t.time.toFixed(1)}`)).toEqual([]); } };

/** Thirty minutes of the starter city, checked for touching twice a second. */
export function halfHour(rate: number, start: number): Traffic {
  const g = new Game(7), t = new Traffic(g.net, g.buildings, g.gone, 7);
  t.rate = rate;
  t.prime(start);
  for (let m = 0, last = 0; m < 30; m += 5) {
    run(t, 300);
    expect(t.arrived - last).toBeGreaterThan(rate);
    last = t.arrived;
  }
  expect(Math.max(...t.vehicles.map((v) => v.still))).toBeLessThan(430);
  return t;
}
