import { bend, straight, type P2 } from './curve';
import { emptyNetwork, pathAt, pathOf, type Network } from './network';
import { build, planRoute, type Draft } from './plan';
import { structures } from './profile';
import { halfWidth } from './roadTypes';
import { groundOf, peakOf, topOf, type Shape } from './meet';
import { reserveNetwork, Space, type Reservation } from './space';
import { fill, type Plan2 } from './lots';
import { noise, rng, type Terrain } from './terrain';

/** Settlements in the first city. The radius shapes density. */
export const TOWN = { x: 620, z: -180, r: 900 };
export const VILLAGES = [
  { x: -1250, z: -420, r: 260, name: 'Neempur' },
  { x: -650, z: 1500, r: 260, name: 'Kasarwadi' },
  { x: 1150, z: 1650, r: 280, name: 'Sagarpada' },
];

export type BuildingKind = 'house' | 'shop' | 'flats' | 'office' | 'tower' | 'shed' | 'barn';
/** The first town is generated from the seed and never saved. Buildings grown in zones are. */
export interface Building { id: number; kind: BuildingKind; x: number; z: number; y: number; rot: number; w: number; d: number; h: number; seed: number; /** When work on it began and will end, in growth seconds. Left out once it is finished. */ from?: number; until?: number; /** Outline of a building shaped to its land: points along its width and towards its front. Left out for plain ones. */ plan?: Plan2 }

export const urbanAt = (x: number, z: number): number => {
  let u = Math.max(0, 1 - Math.hypot(x - TOWN.x, (z - TOWN.z) * 1.25) / TOWN.r);
  for (const v of VILLAGES) u = Math.max(u, 0.6 * Math.max(0, 1 - Math.hypot(x - v.x, z - v.z) / v.r));
  return u;
};

const inTown = (x: number, z: number) => Math.hypot(x - TOWN.x, (z - TOWN.z) * 1.25) < TOWN.r;

/** Woodland density, 0 to 1. Trees grow above about 0.5. */
export const woodAt = (x: number, z: number, seed: number): number =>
  noise(x / 340, z / 340, seed + 200) * 0.65 + noise(x / 90, z / 90, seed + 201) * 0.35;

/** The roads that exist when a new city is first opened. */
export function starterNetwork(t: Terrain): Network {
  let n = emptyNetwork();
  const road = (d: Partial<Draft> & Pick<Draft, 'curves'>) => {
    const full: Draft = { type: 'street', bridge: 'auto', start: { h: 0 }, end: { h: 0 }, midH: null, cross: 'join', ...d };
    const at = (p: P2) => [...n.nodes.values()].find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 14);
    const s = at(full.curves[0]![0]), e = at(full.curves[full.curves.length - 1]![3]);
    if (s) full.start = { h: 0, snap: { kind: 'node', id: s.id } };
    if (e) full.end = { h: 0, snap: { kind: 'node', id: e.id } };
    // A piece that does not suit this seed is left out rather than breaking the map.
    if (planRoute(n, t, full).ok) n = build(n, t, full);
  };
  const p = (x: number, z: number): P2 => ({ x, z });
  // Main avenue, curving through the town, and its extension west.
  road({ type: 'avenue', curves: [bend(p(-220, -60), p(1500, -330), p(640, -90))] });
  road({ type: 'street', curves: [bend(p(-1250, -420), p(-220, -60), p(-720, -330))] });
  // Cross streets.
  road({ type: 'avenue', curves: [bend(p(560, -900), p(700, 330), p(560, -260))] });
  road({ curves: [bend(p(150, -640), p(180, 260), p(205, -200))] });
  road({ curves: [bend(p(1010, -820), p(1080, 240), p(1000, -280))] });
  road({ curves: [bend(p(1320, -760), p(1400, 160), p(1350, -300))] });
  // Parallel streets.
  road({ curves: [bend(p(-60, -420), p(1420, -640), p(680, -480))] });
  road({ curves: [bend(p(20, 200), p(1460, 60), p(700, 170))] });
  road({ type: 'oneway', curves: [bend(p(150, -640), p(1010, -820), p(570, -760))] });
  road({ type: 'lane', curves: [bend(p(380, -300), p(380, 60), p(396, -110))] });
  road({ type: 'lane', curves: [bend(p(870, -330), p(880, 60), p(868, -110))] });
  // Coast road.
  road({ curves: [bend(p(1400, 160), p(1560, -1300), p(1640, -540))] });
  // Across the river to the southern villages.
  road({ type: 'avenue', curves: [bend(p(700, 330), p(760, 1250), p(690, 800))] });
  road({ curves: [bend(p(760, 1250), p(1150, 1650), p(880, 1500))] });
  road({ curves: [bend(p(760, 1250), p(-650, 1500), p(80, 1330))] });
  // Village lanes.
  for (const v of VILLAGES) {
    road({ type: 'lane', curves: [bend(p(v.x - 170, v.z + 90), p(v.x + 150, v.z + 130), p(v.x, v.z + 150))] });
    road({ type: 'lane', curves: [straight(p(v.x, v.z), p(v.x - 10, v.z + 200))] });
    road({ type: 'lane', curves: [bend(p(v.x, v.z), p(v.x - 200, v.z - 120), p(v.x - 90, v.z - 90))] });
  }
  return n;
}

const SIZE: Record<BuildingKind, [number, number, number, number]> = {
  // width min, width range, depth min, depth range
  house: [8, 4, 8, 4], shop: [10, 8, 11, 5], flats: [16, 12, 13, 5], office: [22, 14, 18, 8], tower: [24, 8, 24, 8], shed: [22, 16, 16, 10], barn: [10, 4, 14, 5],
};
const FLOOR = 3.2;

/** Places buildings beside the starter roads, facing them. */
export function townBuildings(t: Terrain, starter: Network): Building[] {
  const r = rng(t.seed * 7919 + 13), out: Building[] = [], taken = new Space();
  const roads = reserveNetwork(starter, structures(starter, t), t);
  let id = 1;
  const pick = (u: number): BuildingKind => {
    const v = r();
    if (u > 0.68) return v < 0.26 ? 'tower' : v < 0.62 ? 'office' : 'flats';
    if (u > 0.42) return v < 0.08 ? 'tower' : v < 0.3 ? 'office' : v < 0.75 ? 'flats' : 'shop';
    if (u > 0.18) return v < 0.4 ? 'flats' : v < 0.7 ? 'shop' : 'house';
    return v < 0.88 ? 'house' : 'shed';
  };
  for (const row of [0, 1, 2, 3]) {
    for (const seg of starter.segs.values()) {
      const path = pathOf(seg), hw = halfWidth(seg.type);
      for (const side of [-1, 1]) {
        let s = 8 + r() * 6;
        while (s < path.length - 8) {
          const q0 = pathAt(path, s), u = urbanAt(q0.x, q0.z);
          if (u <= 0.02) { s += 30; continue; }
          const kind = pick(inTown(q0.x, q0.z) ? Math.max(0.05, u - row * 0.09) : u * 0.45), [w0, wr, d0, dr] = SIZE[kind];
          const w = w0 + r() * wr, d = d0 + r() * dr, gap = kind === 'house' ? 5 + r() * 9 : 3 + r() * 5;
          const q = pathAt(path, s + w / 2);
          const off = hw + (kind === 'house' ? 5 : 3.5) + d / 2 + row * (30 + r() * 7);
          const x = q.x - q.tz * side * off, z = q.z + q.tx * side * off;
          s += w + gap;
          if (r() > [0.94, 0.8, 0.62, 0.45][row]! * Math.min(1, u * 3 + 0.35)) continue;
          const y = t.heightAt(x, z), R = Math.hypot(w, d) / 2;
          const corner = (a: number, b: number) => t.heightAt(x + q.tx * a - q.tz * b, z + q.tz * a + q.tx * b);
          const low = Math.min(corner(w / 2, d / 2), corner(-w / 2, d / 2), corner(w / 2, -d / 2), corner(-w / 2, -d / 2));
          if (y < 3 || y - low > 4) continue;
          if (footprintHit(roads, x, z, q.tx, q.tz, w, d, y - 5, y + 200)) continue;
          if (taken.hit(x, z, R * 0.86, 0, 1)) continue;
          taken.add({ owner: id, x, z, r: R * 0.86, y0: 0, y1: 1 });
          const boost = 1 + 0.9 * noise(x / 260, z / 260, t.seed + 3);
          const floors = kind === 'house' ? 1 + Math.floor(r() * 2.2) : kind === 'shop' ? 2 + Math.floor(r() * 3) : kind === 'shed' ? 2
            : kind === 'flats' ? 4 + Math.floor(r() * 5 * boost) : kind === 'office' ? 5 + Math.floor(r() * 8 * boost) : 11 + Math.floor(r() * r() * 26 * boost);
          out.push({ id: id++, kind, x, z, y: low, rot: Math.atan2(-q.tz, q.tx) + (side > 0 ? Math.PI : 0), w, d, h: floors * FLOOR + (y - low), seed: r() });
        }
      }
    }
  }
  return out;
}

/** Tests a rotated rectangle against reserved space using a few circles. */
export function footprintHit(space: Space, x: number, z: number, ax: number, az: number, w: number, d: number, y0: number, y1: number, only?: (e: Reservation) => boolean): boolean {
  const r = Math.min(w, d) / 2, n = Math.max(1, Math.ceil(Math.max(w, d) / (r * 1.5))), along = w >= d;
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * (Math.max(w, d) / 2 - r);
    const px = along ? x + ax * k : x - az * k, pz = along ? z + az * k : z + ax * k;
    if (space.hit(px, pz, r, y0, y1, undefined, only)) return true;
  }
  return false;
}

const filled = new WeakMap<Plan2, { x: number; z: number; r: number }[]>();
/** Circles that cover a building's ground, in the world. */
export function circlesOf(b: Building): { x: number; z: number; r: number }[] {
  const c = Math.cos(b.rot), q = Math.sin(b.rot), out: { x: number; z: number; r: number }[] = [], put = (u: number, v: number, r: number) => out.push({ x: b.x + u * c + v * q, z: b.z - u * q + v * c, r });
  if (b.plan) { let f = filled.get(b.plan); if (!f) filled.set(b.plan, (f = fill(b.plan))); for (const e of f) put(e.x, e.z, e.r); return out; }
  const r = Math.min(b.w, b.d) / 2, long = Math.max(b.w, b.d), n = Math.max(1, Math.ceil(long / (r * 1.5)));
  for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : ((i / (n - 1)) * 2 - 1) * (long / 2 - r); if (b.w >= b.d) put(k, 0, r); else put(0, k, r); }
  return out;
}

/** Space taken up by standing buildings. One that carries a road ends at its roof. */
export function standingSpace(list: readonly Building[], shapes: ReadonlyMap<number, Shape>, t: Terrain): Space {
  const s = new Space();
  for (const b of list) {
    const top = shapes.get(b.id)?.rest ? topOf(b, groundOf(b, t)) : peakOf(b);
    for (const c of circlesOf(b)) s.add({ owner: b.id, ...c, y0: b.y - 4, y1: top });
  }
  return s;
}

/** Buildings that a route has taken the place of. Derived, so undo restores them by itself. */
export function displaced(buildings: readonly Building[], space: Space, spared?: (road: number, building: number) => boolean): Set<number> {
  const out = new Set<number>();
  for (const b of buildings) {
    if (circlesOf(b).some((c) => space.hit(c.x, c.z, c.r, b.y - 4, peakOf(b) + 1, undefined, spared && ((e) => !spared(e.owner, b.id))))) out.add(b.id);
  }
  return out;
}
