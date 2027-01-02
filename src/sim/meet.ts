import type { PathPoint, Segment } from './network';
import { kindAt, type Interval } from './profile';
import { halfWidth, type RoadTypeId } from './roadTypes';
import type { Terrain } from './terrain';
import { circlesOf, type Building } from './town';

/** What a road does about buildings in its way. */
export type Meet = 'clear' | 'through' | 'roof' | 'over' | 'under';
/** A building that shares its land with a road. Kept on the road, so undo and saving cover it. */
export interface Keep { readonly id: number; readonly how: 'through' | 'roof' }

export const FLOOR = 3.2;
/** Room for traffic above the road, and the slab that carries the floors above. */
export const HEADROOM = 6.4, SLAB = 1.2;
/** How far above its roof a building can still hold a road up. */
const REACH = 14;

/** Thickness of a raised road from its surface down. */
export const deckOf = (type: RoadTypeId): number => Math.max(1.5, Math.min(2.3, halfWidth(type) * 0.2));

/** Level a plot is built up to: the highest ground beneath it, within reason. */
const grounds = new WeakMap<Building, number>();
export function groundOf(b: Building, t: Terrain): number {
  let y = grounds.get(b);
  if (y !== undefined) return y;
  const c = Math.cos(b.rot), s = Math.sin(b.rot);
  y = b.y;
  for (const u of [-0.6, 0, 0.6]) for (const v of [-0.6, 0, 0.6]) y = Math.max(y, t.heightAt(b.x + u * b.w * c + v * b.d * s, b.z - u * b.w * s + v * b.d * c));
  y = Math.min(y, b.y + 3);
  grounds.set(b, y);
  return y;
}
/** Height of the main roof. */
export function topOf(b: Building, ground: number): number {
  const g = ground - b.y + 0.18;
  return b.y + (b.kind === 'shed' ? Math.max(b.h, g + 4) : g + Math.max(1, Math.floor((b.h + 0.5 - g) / FLOOR)) * FLOOR);
}
/** Height of the very tip: tanks, lift rooms, spires. */
export const peakOf = (b: Building): number => b.y + b.h + (b.kind === 'tower' ? 24 : 4.7);
/** Rough value, used for compensation until buildings have an economy. */
export const valueOf = (b: Building): number => b.w * b.d * Math.max(1, Math.round(b.h / FLOOR)) * 2500;

/** World to building: x along its width, z towards its front. */
export function local(b: Building, x: number, z: number): [number, number] {
  const c = Math.cos(b.rot), s = Math.sin(b.rot), dx = x - b.x, dz = z - b.z;
  return [dx * c - dz * s, dx * s + dz * c];
}
/** Stretch of a road whose width covers part of a building's plot, or null. Uses the same circles as `displaced`. */
export function spanOver(b: Building, pts: readonly PathPoint[], half: number): { s0: number; s1: number; pts: PathPoint[] } | null {
  const r = Math.min(b.w, b.d) / 2, long = Math.max(b.w, b.d), n = Math.max(1, Math.ceil(long / (r * 1.5))), reach = r + half + 1, out: PathPoint[] = [], far = long / 2 + reach;
  const own = b.plan && circlesOf(b);
  for (const p of pts) {
    if (Math.abs(p.x - b.x) > far || Math.abs(p.z - b.z) > far) continue;
    if (own) { if (own.some((c) => Math.hypot(p.x - c.x, p.z - c.z) < c.r + half + 1)) out.push(p); continue; }
    const [u, v] = local(b, p.x, p.z);
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * (long / 2 - r);
      if ((b.w >= b.d ? Math.hypot(u - k, v) : Math.hypot(u, v - k)) < reach) { out.push(p); break; }
    }
  }
  return out.length ? { s0: out[0]!.s, s1: out[out.length - 1]!.s, pts: out } : null;
}

export type Flat = [number, number][];
const areaOf = (p: Flat) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]!; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** Part of a convex outline where x*nx + z*nz >= d. */
export function beyond(p: Flat, nx: number, nz: number, d: number): Flat {
  const out: Flat = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!, da = a[0] * nx + a[1] * nz - d, db = b[0] * nx + b[1] * nz - d;
    if (da >= 0) out.push(a);
    if (da * db < 0) { const f = da / (da - db); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  });
  return out.length > 2 && areaOf(out) > 1 ? out : [];
}

/** A passage through a building, in the building's own directions. */
export interface Opening {
  /** Unit vector across the road, the road's middle line measured along it, and half the width of the gap. */
  nx: number; nz: number; o: number; hw: number;
  /** World heights: floor of a raised passage, or null where it starts at the ground, and the ceiling. */
  y0: number | null; y1: number;
  /** What is left of the plot on either side. Empty where the road runs along the edge. */
  sides: [Flat, Flat];
}
/** Points in the building's own directions where the road above must be held up. */
export interface Rest { half: number; at: { x: number; z: number; /** Underside of the road, in the world. */ y: number; tx: number; tz: number }[] }
/** How a building is changed by the roads it shares land with. */
export interface Shape { open: Opening | null; rest: Rest | null }

/** Passage for a road through a building, or null when the building is too small for it. */
export function openingFor(b: Building, t: Terrain, pts: readonly PathPoint[], type: RoadTypeId): Opening | null {
  if (b.kind === 'house' || b.kind === 'shed' || b.kind === 'barn' || b.plan) return null;
  const half = halfWidth(type), ground = groundOf(b, t), W = b.w / 2, D = b.d / 2;
  const q = pts.map((p) => ({ p, l: local(b, p.x, p.z) })).filter(({ l }) => Math.abs(l[0]) < W + 4 && Math.abs(l[1]) < D + 4);
  if (q.length < 2) return null;
  const a = q[0]!.l, z = q[q.length - 1]!.l, len = Math.hypot(z[0] - a[0], z[1] - a[1]);
  if (len < 3) return null;
  const nx = -(z[1] - a[1]) / len, nz = (z[0] - a[0]) / len, off = q.map(({ l }) => l[0] * nx + l[1] * nz), lo = Math.min(...off), hi = Math.max(...off);
  if (hi - lo > 5) return null;
  const o = (lo + hi) / 2, hw = half + 0.8 + (hi - lo) / 2, ys = q.map(({ p }) => p.y), low = Math.min(...ys), y1 = Math.max(...ys) + HEADROOM;
  if (low < ground - 1.2 || topOf(b, ground) - y1 - SLAB < FLOOR * 2 - 0.5) return null;
  const rect: Flat = [[-W, -D], [W, -D], [W, D], [-W, D]], edge = Math.abs(nx) * W + Math.abs(nz) * D;
  const sides: [Flat, Flat] = [beyond(rect, -nx, -nz, hw - o), beyond(rect, nx, nz, hw + o)];
  if ((areaOf(sides[0]) + areaOf(sides[1])) / (b.w * b.d) < 0.25) return null;
  // Slivers are left out, and a side without any building gets columns just beyond the road instead.
  for (const k of [0, 1] as const) { const room = edge - hw - (k ? o : -o); if (room < 1.6) sides[k] = []; if (room < -3) return null; }
  if (!sides[0].length && !sides[1].length) return null;
  const floor = low - deckOf(type) - 0.3;
  return { nx, nz, o, hw, y0: floor - ground > FLOOR ? floor : null, y1, sides };
}
export const canRest = (b: Building): boolean => b.kind !== 'house' && b.kind !== 'shed' && b.kind !== 'barn' && !b.plan && Math.min(b.w, b.d) >= 9;
/** Road surface height for a road resting on a building. */
export const restLevel = (b: Building, t: Terrain, type: RoadTypeId): number => topOf(b, groundOf(b, t)) + deckOf(type) + 0.7;
/** Where a building holds up a road, or null when the road is too low or too high above it. */
export function restFor(b: Building, t: Terrain, pts: readonly PathPoint[], type: RoadTypeId): Rest | null {
  if (!canRest(b)) return null;
  const top = topOf(b, groundOf(b, t)), deck = deckOf(type), at: Rest['at'] = [];
  let last = -Infinity;
  for (const p of pts) {
    const [x, z] = local(b, p.x, p.z);
    if (Math.abs(x) > b.w / 2 - 1 || Math.abs(z) > b.d / 2 - 1) continue;
    const under = p.y - deck;
    if (under < top + 0.35 || under > top + REACH) return null;
    if (p.s - last < 6) continue;
    last = p.s;
    const c = Math.cos(b.rot), s = Math.sin(b.rot);
    at.push({ x, z, y: under, tx: p.tx * c - p.tz * s, tz: p.tx * s + p.tz * c });
  }
  return at.length ? { half: halfWidth(type), at } : null;
}

/** Works out the shape of every building that roads share land with. Buildings a road no longer fits are left out. */
export function shapesOf(segs: Iterable<Segment>, pathPts: (s: Segment) => readonly PathPoint[], buildings: ReadonlyMap<number, Building>, t: Terrain): Map<number, Shape> {
  const by = new Map<string, Segment[]>();
  for (const s of segs) for (const k of s.keep ?? []) { const key = `${k.how}|${k.id}`, l = by.get(key); if (l) l.push(s); else by.set(key, [s]); }
  const out = new Map<number, Shape>();
  for (const [key, list] of by) {
    const [how, n] = key.split('|') as [Keep['how'], string], id = Number(n), b = buildings.get(id);
    if (!b) continue;
    // Pieces of one road are taken together, so a road split inside a building still has one passage.
    const wide = list.reduce((a, s) => (halfWidth(s.type) > halfWidth(a.type) ? s : a)).type, runs = list.map((s) => ({ s, pts: spanOver(b, pathPts(s), halfWidth(s.type))?.pts ?? [] })).filter((r) => r.pts.length);
    if (!runs.length) continue;
    const sh = out.get(id) ?? { open: null, rest: null };
    if (how === 'through') sh.open = openingFor(b, t, joinRuns(runs.map((r) => r.pts)), wide);
    else {
      const rests = runs.map((r) => restFor(b, t, r.pts, r.s.type)).filter((r) => r !== null);
      if (rests.length) sh.rest = { half: Math.max(...rests.map((r) => r.half)), at: rests.flatMap((r) => r.at) };
    }
    if (sh.open || sh.rest) out.set(id, sh);
  }
  return out;
}
/** Chains pieces end to end so that the first and last points are the true ends. */
function joinRuns(runs: PathPoint[][]): PathPoint[] {
  const all = runs.flat();
  if (runs.length < 2) return all;
  let best = -1, dx = 1, dz = 0;
  for (const p of all) for (const q of all) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d > best) { best = d; dx = q.x - p.x; dz = q.z - p.z; } }
  return all.sort((p, q) => (p.x - q.x) * dx + (p.z - q.z) * dz);
}

/** Heights a road takes up at a point, as in `reserveNetwork`. */
function takes(p: PathPoint, iv: readonly Interval[], t: Terrain): [number, number] {
  const k = kindAt(iv, p.s);
  return k === 'bridge' ? [p.y - 2, p.y + 5] : k === 'tunnel' ? [p.y - 1.5, p.y + 6] : [p.y - 60, Math.max(p.y, t.heightAt(p.x, p.z)) + 5];
}
export const blocks = (b: Building, pts: readonly PathPoint[], iv: readonly Interval[], t: Terrain): boolean =>
  pts.some((p) => { const [y0, y1] = takes(p, iv, t); return y1 > b.y - 4 && y0 < peakOf(b) + 1; });
